#!/usr/bin/env node
// Deterministic pre-release contracts. Browser inspection remains necessary for artistic quality.
import {spawnSync} from 'node:child_process';import fs from 'node:fs';
const checks=[['native island winding and static irradiance','scripts/validate_static_lighting.mjs'],['seeded closed island geometry','scripts/validate_island_generator.mjs'],['hangar rock intrusion','scripts/validate_hangar_rock.mjs'],['surfaces and building winding','scripts/validate_surfaces.mjs','--with-glb'],['physical lights and aircraft attachment','scripts/validate_lighting.mjs'],['powered mechanisms and wind','scripts/validate_world_motion.mjs'],['build placement and camera restore','scripts/validate_construction.mjs'],['live aircraft instruments','scripts/validate_instruments.mjs'],['original aircraft geometry','scripts/validate_aircraft_winding.py'],['ground roll and takeoff','scripts/validate_aircraft_takeoff.mjs'],['six hangar bays','scripts/validate_fleet_layout.mjs'],['aircraft role contracts','scripts/validate_aircraft_jobs.mjs'],['pooled explosion effects','scripts/validate_explosions.mjs'],['naval fittings and muzzle attachment','scripts/validate_naval_fittings.mjs'],['boots and low overhead clearance','scripts/validate_feet_clearance.mjs']];
checks.push(['Channel service fleet and gallery coverage','scripts/check_service_fleet.mjs']);
checks.push(['depth inspector fixtures','scripts/check_depth_scan.mjs']);
checks.push(['cruiser cutaway, both lifts and terminals','scripts/validate_surfaces.mjs','--atlas']);
checks.push(['moving deck recovery and cruiser inertia','scripts/validate_deck_landing.mjs']);
checks.push(['channel press, railway and dock recovery','scripts/check_channel_press.mjs']);
checks.push(['weather patrols, deck returns and captive balloon','scripts/check_carrier_watch.mjs']);
checks.push(['Atlantic convoy, pier and island mail','scripts/check_atlantic_line.mjs']);
checks.push(['Cloud wakes and wind drift','scripts/check_cloud_wake.mjs']);
checks.push(['Rescue lights, tow and both berths','scripts/check_rescue.mjs']);
checks.push(['Calais expedition, instruments and transport','scripts/check_calais.mjs']);
checks.push(['story, shore interiors and production','scripts/check_shore.mjs']);
checks.push(['crew portraits and dialogue gestures','scripts/check_crew_portraits.mjs']);
checks.push(['machine park linkages, production and orders','scripts/check_machine_park.mjs']);
checks.push(['four machine routes and recovery','scripts/check_park_routes.mjs']);
checks.push(['East pier, freight and airmail','scripts/check_east_line.mjs']);
checks.push(['Crown Works and rotor trials','scripts/check_rotor_works.mjs']);
checks.push(['Repair yard, supply freight and tanker overhaul','scripts/check_repair_yard.mjs']);
checks.push(['Courier pickup, assisted flight and repair pier access','scripts/check_courier_routes.mjs']);
checks.push(['Flight 17, glassworks and personnel','scripts/check_flight17.mjs']);
checks.push(['Ore train, sand haulage and optical glass','scripts/check_industry.mjs']);
checks.push(['Nord single line and staff instruments','scripts/check_signalbox.mjs']);
checks.push(['Passenger interlocks, shunting and flying forts','scripts/check_rail_network.mjs']);
checks.push(['Intermodal cargo balance and recovery','scripts/check_logistics.mjs']);
checks.push(['Grid, storm charge, building and pilot line','scripts/check_power.mjs']);
checks.push(['Lower port, optical clock, reconnaissance, raids and recovery','scripts/check_raid.mjs']);
checks.push(['Dover promenade, mail and civil defence','scripts/check_fair.mjs']);
checks.push(['District defence, lighting, industry and vehicles','scripts/check_districts.mjs']);
checks.push(['Midnight mail','scripts/check_midnight.mjs']);
checks.push(['Boulevard and rescue tug','scripts/check_blanche.mjs']);
checks.push(['Wardenclyffe and Bennie','scripts/check_tesla.mjs']);
checks.push(['Observer loader and vendor integrity','scripts/check_world_loader.mjs']);
const results=[];
checks.push(['archipelago collisions and transport connections','scripts/validate_collisions.mjs','--hangar']);
for(const [name,...args] of checks){const r=spawnSync(args[0].endsWith('.py')?'python3':process.execPath,args,{encoding:'utf8'});results.push({name,passed:r.status===0});if(r.status!==0){process.stdout.write(r.stdout||'');process.stderr.write(r.stderr||'');console.error('FAIL',name);process.exit(r.status||1);}console.log('PASS',name);}
fs.mkdirSync('artifacts/deploy-20261114',{recursive:true});fs.writeFileSync('artifacts/deploy-20261114/artifact-contracts.json',JSON.stringify({checks:results,scope:'World axis-aligned opaque coplanarity, hangar rock intrusion, building/aircraft triangle orientation, physical lights, powered mechanisms, construction, instruments, six aircraft bays, takeoff, role contracts, explosion pools, naval fittings and muzzle positions, and pilot floor clearance. Does not prove all camera-dependent artifacts or artistic quality.'},null,2));
