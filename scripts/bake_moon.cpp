// Orthographic lunar relief for the fixed sky, atlas and title screen.
// Input maps: NASA's Scientific Visualization Studio, CGI Moon Kit (LROC WAC / LOLA).
// https://svs.gsfc.nasa.gov/4720/  Libraries: libtiff, libwebp. No runtime network access.
// c++ -std=c++17 -O3 scripts/bake_moon.cpp -ltiff -lwebp -o /tmp/bake_moon
// /tmp/bake_moon lroc_color_16bit_srgb_4k.tif ldem_16_uint.tif assets/encyclopedia/broken-moon.webp
#include <tiffio.h>
#include <webp/encode.h>
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <random>
#include <stdexcept>
#include <vector>

using namespace std;
constexpr double pi=3.141592653589793;
constexpr int sizePx=2048;
constexpr double scale=sizePx/3.6;
struct Map {
    unsigned w,h;
    vector<float> data;
    Map(const char* path,int channels){
        TIFF* f=TIFFOpen(path,"r");
        if(!f)throw runtime_error(path);
        uint16_t bits,count;
        TIFFGetField(f,TIFFTAG_IMAGEWIDTH,&w);
        TIFFGetField(f,TIFFTAG_IMAGELENGTH,&h);
        TIFFGetField(f,TIFFTAG_BITSPERSAMPLE,&bits);
        TIFFGetField(f,TIFFTAG_SAMPLESPERPIXEL,&count);
        if(bits!=16||count!=channels||w!=2*h||TIFFScanlineSize(f)!=w*count*2)
            throw runtime_error("Expected a 16-bit cylindrical map, interleaved channels");
        data.resize(w*h);
        vector<uint16_t> row(w*count);
        for(unsigned j=0;j<h;j++){
            if(TIFFReadScanline(f,row.data(),j)<0)throw runtime_error(path);
            for(unsigned i=0;i<w;i++){
                auto p=&row[i*count];
                data[j*w+i]=count==1?(p[0]-20000)*.0005:(p[0]*.25+p[1]*.6+p[2]*.15)/65535;
            }
        }
        TIFFClose(f);
    }
    double get(double u,double v)const{
        double x=clamp(w*u-.5,0.,w-1.001),y=clamp(h*v-.5,0.,h-1.001);
        int i=int(y)*w+int(x);
        x-=int(x);y-=int(y);
        return (1-y)*((1-x)*data[i]+x*data[i+1])+y*((1-x)*data[i+w]+x*data[i+w+1]);
    }
};

double hash2d(int x,int y){
    uint32_t h=unsigned(x)*0x9e3779b9u+unsigned(y)*0xabcd1033u;
    h=(h^(h>>16))*0x7feb352du;
    h=(h^(h>>15))*0x846ca68bu;
    return double(h^(h>>16))/2147483648.-1.;
}
double noise(double x,double y){
    int i=floor(x),j=floor(y);
    x-=i;y-=j;
    return (1-y)*((1-x)*hash2d(i,j)+x*hash2d(i+1,j))+y*((1-x)*hash2d(i,j+1)+x*hash2d(i+1,j+1));
}
double rock(double x,double y){
    double sum=0,a=.53;
    for(int k=0;k<8;k++){
        sum+=a*noise(x,y);
        double next=1.74*x-1.21*y+7;
        y=1.21*x+1.74*y;x=next;a*=.56;
    }
    return sum;
}
struct Piece { double x,y,angle; int side,half; };
const Piece pieces[]={
    {-.064,-.048,-.035,-1,-1},{.091,-.068,.026,1,-1},
    {-.132,.086,.013,-1,1},{.056,.074,-.024,1,1}
};

// Staggered triple junctions. The two sides of each broken edge share
// the same geology. Noise at different depths roughens the exposed rock.
double fault(double x,double y,const Piece& p){
    double axial=x+.47*y-.025+.153*rock(4*x,4*y);
    double cross=y+(p.side<0?.29:.48)*x-p.side*.225+.13*rock(4*x+17,4*y-8);
    return min(p.side*axial,p.half*cross);
}
struct Pixel {double tone=0,a=0;};
Pixel mineral(double l){return {clamp(l,0.,1.),1};}

// Broad areas of ink like the flight posters. Keep a little continuous
// shading between colours so the edge of a crater never becomes a ring.
struct Ink {double r,g,b;};
Ink print(const vector<Pixel>& plate,int i,int j){
    constexpr Ink inks[]={{20,53,70},{43,85,103},{88,125,133},{149,164,154},
                         {199,189,155},{233,208,157},{251,232,193}};
    double centre=plate[j*sizePx+i].tone,total=0,coverage=0;
    for(int y=-4;y<=4;y+=2)for(int x=-4;x<=4;x+=2){
        const auto& p=plate[(j+y)*sizePx+i+x];
        double d=p.tone-centre;
        double w=p.a/(1+14*d*d);
        total+=w*p.tone;coverage+=w;
    }
    double value=.28*centre+.72*total/coverage+.036*rock(i*.042,j*.042);
    double t=clamp(value*6.28-.13,0.,5.999);
    int k=int(t);
    t-=k;
    double s=clamp((t-.34)/.32,0.,1.);
    double f=.3*t+.7*s*s*(3-2*s);
    auto a=inks[k],b=inks[k+1];
    return {a.r+(b.r-a.r)*f,a.g+(b.g-a.g)*f,a.b+(b.b-a.b)*f};
}
Pixel trace(double X,double Y,const Map& colour,const Map& height){
    for(auto& p:pieces){
        double x=(X-p.x)*cos(p.angle)+(Y-p.y)*sin(p.angle);
        double y=(Y-p.y)*cos(p.angle)-(X-p.x)*sin(p.angle);
        double r2=x*x+y*y;
        if(r2>1.015)continue;
        double edge=fault(x,y,p);
        if(edge<-.103)continue;
        double z=sqrt(max(0.,1-r2));
        double lon=atan2(x,z),lat=asin(clamp(y,-1.,1.));
        double u=.5+lon/(2*pi),v=.5+lat/pi;
        if(r2>1+height.get(u,v)*2/1737.4)continue;
        double grain=noise(650*x,650*y);
        if(edge<0){
            // March obliquely down the broken face. The farther wall
            // falls into shadow. Space between the pieces stays transparent.
            for(int i=1;i<=26;i++){
                double depth=i/26.;
                double q=fault(x+.052*p.side*depth,y+.043*p.half*depth,p)+
                    .014*rock(x*41+depth*3,y*41);
                if(q<0)continue;
                double n=rock(49*x,49*y)+.45*grain;
                double sun=(p.side>0?.36:.105)+.08*p.half;
                return mineral((sun+.24*n)*(.96-.85*depth)+.055);
            }
            continue;
        }
        // Shade the sphere in camera space. Gradients are kilometres
        // per kilometre along parallels and meridians, exaggerated for distance.
        double step=1./height.w,km=1737.4*step*2*pi;
        double du=(height.get(u+step,v)-height.get(u-step,v))/(2*km*max(.18,cos(lat)));
        double dv=(height.get(u,v+2*step)-height.get(u,v-2*step))/(2*km);
        double sun=-.61*x-.44*y+.66*z;
        double east=-.61*cos(lon)-.66*sin(lon);
        double south=.61*sin(lon)*y-.44*cos(lat)-.66*cos(lon)*y;
        double diffuse=(sun-1.42*(du*east+dv*south))/sqrt(1+2.02*(du*du+dv*dv));
        double light=pow(max(0.,diffuse),.63);
        double albedo=colour.get(u,v);
        double tone=(.13+.82*light)*(.025+1.47*albedo)+.014*grain;
        if(edge<.017)tone+=max(0.,sun)*(.3+.13*grain+.2*rock(95*x,95*y))*(1-edge/.017);
        return mineral(tone);
    }
    return {};
}

int main(int argc,char** argv){
    if(argc!=4)return 1;
    Map colour(argv[1],3),height(argv[2],1);
    vector<Pixel> plate(sizePx*sizePx);
    for(int j=0;j<sizePx;j++)for(int i=0;i<sizePx;i++){
        double x=(i+.5-sizePx/2)/scale,y=(j+.5-sizePx/2)/scale;
        if(x*x+y*y<1.32)plate[j*sizePx+i]=trace(x,y,colour,height);
    }
    // Fragments drift from the four exits, with sparse strays. No planet rings.
    mt19937 gen(1939);
    auto random01=[&](){return double(gen())/4294967296.;};
    const double exits[]={-1.13,2.01,-.24,3.10};
    for(int k=0;k<1150;k++){
        double spread=random01()*random01(),ang=exits[k%4]+(.16+.46*spread)*(random01()+random01()-1);
        if(k%6==0)ang=random01()*2*pi;
        double dist=1.055+.51*spread;
        double cx=sizePx/2+scale*dist*cos(ang),cy=sizePx/2+scale*dist*sin(ang);
        double rad=.6+scale*(k%6?.033:.013)*pow(random01(),9)*(1-.83*spread);
        double aspect=.29+random01()*.56,turn=random01()*pi;
        for(int j=int(cy-1.55*rad);j<=cy+1.55*rad;j++)for(int i=int(cx-1.55*rad);i<=cx+1.55*rad;i++){
            double x=(i+.5-cx)/rad,y=(j+.5-cy)/rad;
            double local=(x*cos(turn)+y*sin(turn))/aspect;
            double r=hypot(local,y*cos(turn)-x*sin(turn));
            double f=rock(x*2+37*k,y*2);
            if(r>1+.38*f)continue;
            Pixel& target=plate[j*sizePx+i];
            if(target.a)continue;
            target=mineral(.09+.63*max(0.,.36-.61*x-.44*y+.64*f+.16*hash2d(i,j)));
            target.a=clamp(rad/2,.27,1.);
        }
    }
    vector<uint8_t> rgba(plate.size()*4);
    for(int j=4;j<sizePx-4;j++)for(int i=4;i<sizePx-4;i++){
        int index=j*sizePx+i;
        if(!plate[index].a)continue;
        auto p=print(plate,i,j);
        rgba[4*index]=p.r;rgba[4*index+1]=p.g;rgba[4*index+2]=p.b;rgba[4*index+3]=255*plate[index].a;
    }
    uint8_t* bytes=nullptr;
    auto length=WebPEncodeRGBA(rgba.data(),sizePx,sizePx,4*sizePx,94,&bytes);
    FILE* out=fopen(argv[3],"wb");
    if(!out||!length||fwrite(bytes,1,length,out)!=length)return 2;
    WebPFree(bytes);
    return fclose(out);
}
