# Бродяга

Браузерная игра по мотивам Project Nomads на Babylon.js 8.56.2. Летающие острова, винтовая авиация межвоенной Европы и авианесущий крейсер «Бродяга».

[Играть](https://locia.work/nomad/) · [Открыть атлас](https://locia.work/nomad/src/content/atlas.html) · [Мастерская игры](#мастерская-игры) · [Как пополнить атлас](#атлас-интербеллума)

## Запуск игры

Из корня проекта запустите `python3 scripts/dev_server.py` и откройте [локальную игру](http://127.0.0.1:5188/). Для запуска достаточно Python 3 и настольного браузера с WebGL. Движок, модели и изображения поставляются в репозитории.

В меню две сюжетные главы и свободный вылет.

- **Туманный фарватер.** Вы начинаете в воздухе на грузовом самолёте. Уходите от эсминца через туманный архипелаг, следуйте радиоориентирам и отыщите крейсер на камнях. Сядьте на палубу, подайте аварийное питание, запустите подъёмные машины и дайте залп по преследователю. Для посадки и действий у механизмов нажимайте **E**, когда появится подсказка.
- **Перехват у Дувра.** Вы ведёте штурмовик против линкора «Колосс» и его эскорта Tribal. «Бродяга» поддерживает вас огнём. Клавиша **T** запускает воздушную торпеду по эскорту, а после его потопления — по флагману. Цель главы — потопить «Колосс».
- **Ангар · свободный вылет.** В ангаре стоят грузовой самолёт, истребитель, штурмовик и бомбардировщик. Подойдите к выбранной машине и нажмите **E**. На полосе клавиша **I** или выключатель на приборной доске запускает и глушит мотор на стоянке. Удержание **W** запускает мотор и начинает разбег. У каждого борта своя управляемость и работа. Полный список клавиш доступен в меню «Управление» и по **F1**.

В первой главе подойдите к аварийному щиту и нажмите **E**. Пилот опускает рубильник. Пока генератор набирает обороты, стрелка вольтметра поднимается, свет проходит по секциям ангара и начинает вращаться палубный радар.

«Клык» несёт пару неуправляемых ракет (**F**), «Поморник» — одну бомбу, «Молот» — две (**F**, по одной за нажатие). «Рыба-меч» несёт одну воздушную торпеду (**T**). В главе у Дувра «Клык» получает дополнительную торпеду. Она сбрасывается с подвеса и включает вымышленный маршевый двигатель после отделения. После расхода боезапаса вернитесь на «Бродягу» и выберите самолёт для нового вылета. Остаток виден на приборной панели.

У шести игровых самолётов свои чистые скорости сваливания, предельные углы атаки и сопротивление. Крен и подвешенный груз повышают скорость сваливания. Боеприпасы наследуют движение самолёта, пули и бомбы отклоняются вниз, а неуправляемая ракета после выгорания двигателя продолжает полёт по инерции.

Модели подвесов сделаны для игры. Форму торпедоносца и расположение подвеса сверяли с [фото Fairey Swordfish из NHHC](https://www.history.navy.mil/our-collections/photography/numerical-list-of-images/nhhc-series/nh-series/NH-94000/NH-94122.html) и [восстановленным Swordfish W5856](https://navywings.org.uk/portfolio/swordfish-w5856/). Для внешнего вида крашеных бомб и открытых ракетных направляющих использовали [каталог](https://assets.rafmuseum.org.uk/app/uploads/2026/02/17154638/WEAPONS_ORDNANCE_MILITARY_SYSTEMS.pdf) и [исторический сборник RAF Museum](https://www.rafmuseum.org.uk/documents/Research/RAF-Historical-Society-Journals/Journal_45_Seminar_conventional_weapons.pdf).

## Мастерская игры

Запуск из корня проекта: `npm run workshop`. Адрес: <http://127.0.0.1:5191/workshop/>. Для предпросмотра нужны WebGL и современный настольный браузер. Сервер слушает только локальную машину.

- **Модели и материалы.** Начните с катера, моноплана или острова. Редактируйте детали, размеры, сечения и покрытие. Сохраняйте исходники как `.nomad.json` в `workshop/projects/`. Экспорт GLB включает текстуры. Игровые GLB лежат в `assets/`, идентификаторы загрузчика — в `src/engine/assetManager.js`.
- **Сценарий, сюжет, персонажи и радио.** В первой миссии точки заданы относительно корпуса крейсера. У точки можно выбрать реплику. Для новой озвучки положите MP3 в `assets/audio/fog-passage/`. Радио с изменённым текстом остаётся с субтитрами до синхронизации записи.
- **Ролики и эффекты.** Предпросмотр использует ту же функцию камеры и те же эффекты взрывов, что и игра. Можно переставить планы, поменять якорь, координаты, длительность и поле зрения, просмотреть по времени и записать видео WebM. Модели в окне превиза показываются в постановочной сцене. Кнопка «В игру» открывает игровой свет, окружение и полёт.
- **Сохранение.** «Записать в проект» обновляет `src/content/passage.js` после проверки связей и наличия записей. Игра читает этот файл при следующем открытии. Конфликт двух редакторов предлагает сохранить отдельный черновик. Новые главы в разделе «Сюжет» — рабочие записи; самостоятельные игровые механики реализуются в коде уровня.
- **Проверки.** `npm run workshop:check` проверяет связи, аудиофайлы, допустимые параметры сцен и заполнение атласа. Эта проверка входит в сборку игры. Инструменты разработки в публичную игровую сборку не копируются.

Исходники [мастерской](workshop/), [пример катера](workshop/projects/harbor-launch.nomad.json) и его [игровая модель](assets/workshop/harbor-launch.glb) доступны в репозитории. Для изменения точек маршрута, реплик и планов ролика откройте [сценарий первой миссии](src/content/passage.js).

Экспортёр GLB мастерской — официальный `babylonjs-serializers` 8.56.2, Apache-2.0 (см. `vendor/BABYLON-LICENSE.txt`).

Для воспроизводимой сборки отдельной модели установите зависимости проекта (`npm install` и `npx playwright install chromium`). Команда `npm run asset:build -- workshop/projects/harbor-launch.nomad.json harbor-launch` создаёт GLB, исходник и PNG вида из мастерской и повторно открывает GLB загрузчиком Babylon. Модель доступна уровням как `workshop/harbor-launch` через обычный `AssetManager`. Для нового изделия используйте собственный ID; повторная сборка обновляет файлы этого ID.

Браузерная проверка открытой мастерской: `npm run workshop:smoke`. Она записывает WebM, проверяет анимации персонажа, сборку модели и возврат из атласа в игру.

## Атлас интербеллума

Книга открывается из главного меню и из паузы. Общий поиск охватывает историю эпохи и мир «Бродяги». В разделах «Авиация» и «Корабли» можно рассмотреть историческую технику и открыть иллюстрацию в полном размере. Из статьи о Tribal можно перейти к игровому эсминцу и вернуться к архивному чертежу. Параметр `?card=название` открывает конкретную статью. Исторические рабочие заметки доступны в мастерской. [Читать атлас](https://locia.work/nomad/src/content/atlas.html)

Статьи о Данциге, Монтрё, таможне и стройке плотины Гувера опираются на книгу Громского и Чаусова и первичные документы. В статье об авиапочте есть снимок погрузки в Junkers-Larsen. Раздел «В мире „Бродяги“» связывает исторический сюжет с правилами рейсов, станциями и досмотром в игре. [Каталог новых статей](src/content/interbellumTransport.js)

Чтобы добавить карточку:

1. Добавьте статью в [каталог](src/content/references.js) по образцу соседней записи. Укажите категорию, название, дату, текст, рабочую заметку или связь с игрой, источник, ссылку и сведения о правах.
2. Поместите изображения в [папку иллюстраций](assets/encyclopedia/). Для серии фото и чертежей заполните `gallery`. У каждой иллюстрации есть имя файла, подпись, автор или архив, ссылка на источник и условия использования. Карточка Tribal показывает, как отдельно указать источник статьи и происхождение каждого изображения.
3. Выполните `npm run workshop:check`. Откройте карточку в [локальном атласе](http://127.0.0.1:5188/src/content/atlas.html) и проверьте подписи и полноразмерные изображения.

## Плакатная обработка и развёртка крейсера

Кадр `?shot=arch_poster&hud=0` показывает «Бродягу» и самолёт сопровождения. Добавьте `&paper=0`, чтобы сравнить фактуру бумаги при той же цветокоррекции, или `&poster=0`, чтобы отключить весь проход. На низком качестве зерно отключено. На крупном плане `?shot=arch_wear&hud=0` можно рассмотреть ремонтные листы и UV-швы надстройки.

Параметр `?print=1` включает пробный вариант с крупными полутонами, приглушёнными бликами и более чёткими тенями на облаках. Его можно открыть с обычного меню или добавить к обзорному кадру для сравнения с прежним видом. На низком качестве используются только цветовые изменения без дополнительных выборок из буфера кадра.

В этом варианте неровный край тени и сухие мазки на «Бродяге» и «Осе» рассчитываются в координатах модели. Добавьте `&brush=0`, чтобы сравнить освещение при той же обработке кадра и той же палитре неба.

Добавьте `&light=1` к `?print=1` для пробы с заданной формой света. Вершины носа «Бродяги» и крыла «Осы» хранят расстояния до границы тени и до светлой кромки. Вариант доступен в обычном полёте и в обзорных ракурсах `arch_poster`, `arch_wear` и `arch_airframe&airframe=fighter`.

В районе старта «Бродяги» две гряды на разной высоте обрамляют крейсер. С дальнего расстояния видны рисованные силуэты, вблизи проявляется объём. Сравнить облака в том же ракурсе можно с `?shot=arch_poster&hud=0&print=1&light=1&clouds=0`.

На «Бродяге» и «Осе» рисованный свет работает вместе с картами окраски. Мазки привязаны к модели и плавно исчезают вдали. Бортовая карта крейсера хранит в RGB окислы, швы с потёками и тон краски. Карта «Осы» использует эти каналы для рельефа, потёртостей и тона обшивки. Карты пересобираются скриптами `bake_vagabond_wear.py` и `bake_workshop_surfaces.py`. Параметр `&paint=0` возвращает прежние материалы и свет на обеих камерах.

Для проверки материалов в обычных сценах используйте `?shot=arch_city&hud=0` для городского пролёта и `?shot=arch_ramp&hud=0` для пассажирского перрона. На перроне и грузовой набережной рисунок бетона привязан к метрам модели.

Фактура скал строится из общей карты `painted-cliff.webp`, которую можно пересобрать командой `python3 scripts/bake_painted_cliff.py`. Цвет граней зависит от направления игрового солнца. Камеры `?shot=arch_channel&shore=chalk&hud=0` и `?shot=arch_crags&hud=0` показывают меловой берег и дрейфующие обломки. Параметр `&paint=0` возвращает прежнее освещение и фактуру скал.

Развёртка брони строится по плоскостям панелей в масштабе модели. Команда `node scripts/validate_surfaces.mjs --report /tmp/nomad-surfaces.json` проверяет длины рёбер в UV и ищет наложения поверхностей. Маску ржавчины для бортовой развёртки можно пересобрать командой `python3 scripts/bake_vagabond_wear.py` с NumPy и Pillow.

## World generation

`src/islandGenerator.js` generates seeded forest/industrial cap and keel geometry with a shared closed edge, an analytic matching height field and material blending. Each island is8960 triangles and two terrain draws. Main base uses a unified SDF rock shell with a cave and stair channel (`src/rockShell.js`), about29k triangles, generated in~0.12s in the measured local Node run.

Rock materials use a shared generated painted albedo and triplanar projection at a fixed metre scale. Lighting uses a local prefiltered HDR environment, neutral tone mapping and a single gamma path. Clouds use an atmosphere shader rather than sphere stacks; damaged-engine smoke uses soft alpha billboards.

## Checks

При запущенном локальном сервере команда `node scripts/check_dover.cjs` открывает вторую главу в Chromium, перезапускает её из паузы, выполняет пуски с клавиатуры и проверяет экран победы и сохранение результата. Можно передать адрес опубликованной игры последним аргументом. Для этой проверки нужны зависимости npm и Chromium для Playwright.

```sh
node scripts/validate_runtime.mjs
node scripts/validate_island_generator.mjs
node scripts/validate_collisions.mjs --hangar
python3 scripts/repair_building_surfaces.py --report artifacts/first-pass/models/final-surface-audit.json
```

`?qa=1` exposes development checkpoints. They set up test situations; they are not evidence of an uninterrupted first-mission playthrough. `?metrics=1` writes sampled canvas metrics to the body's DOM dataset. Neither appears on the normal route.

[Художественное направление и музейные референсы интербеллума](workshop/INTERBELLUM.md)

Визуальный язык архипелага опирается на окраску портовой авиации 1930-х. Морская зелень объединяет флот и портовые сооружения, киноварь выделяет пояс корпуса и край вымпела, охра и слоновая кость читаются на полотне и эмблемах. У «Бродяги» и маяка один раздвоенный вымпел с крылатой розой ветров. Для новых ассетов сравнивайте силуэт с палубной камеры, а масштаб краски, швов и потёртостей — с камеры у самолёта.

Скрипт `python3 scripts/bake_workshop_surfaces.py` собирает карты обшивки самолётов, кирпича портовой фабрики и рельефа ангара. Зависимости указаны в `requirements.txt`. В карте обшивки красный канал хранит высоту стыков и заклёпок, зелёный — участки обнажённого металла, синий — вариацию покрытия.

Для деревянного настила «Чайки» и «Колосса» используйте `python3 scripts/bake_fleet_deck.py`. Сечения корпуса, авиационные галереи и надстройки заданы в [модели авианосца](src/props/carrierGroup.js) и [модели линкора](src/props/heavyBattleship.js). Силуэты и палубное оборудование можно рассмотреть с камер `?shot=arch_carrier&hud=0` и `?shot=arch_colossus&hud=0`.
Фактуру литой и катаной брони линкора пересобирает `python3 scripts/bake_colossus_armor.py`.

Палубные установки собраны в [модуле корабельного вооружения](src/props/navalFittings.js). Зенитные трассеры эсминца и линкора начинаются у стволов, которые поворачиваются к игроку. Торпеды в походном положении видны на [«Стриже»](https://locia.work/nomad/?shot=arch_torpedo_boat&hud=0) и [эсминце преследования](https://locia.work/nomad/?shot=arch_destroyer&hud=0).

В порту у механических мастерских тот же крылатый компас, что у флота. Часовая башня служит ориентиром при заходе, высокие пролёты освещают станки, а грузовые ставни выходят на крытый перрон. Общий силуэт проверяется с `?shot=arch_industrial`, вход и стыки фасада — с `?shot=arch_workshops&hud=0`. Карты заводского остекления, облицовки и эмалированной вывески воспроизводятся командой `python3 scripts/bake_port_works.py`.

У мельницы на Изумрудном Утёсе есть три надела — рожь, жнивьё и пашня. Две колеи ведут от ворот к полям. Осмотреть хозяйство можно с камеры `?shot=arch_mill&hud=0`.

Грузы учитываются партиями в течение вылета. Урожай пополняет зерно, мельница тратит зерно и запасные части на муку. «Ласточка» разгружает груз на стоянке и забирает обратный перед вылетом. Рабочая смена западного порта расходует продовольствие и выпускает запчасти и ремонтные комплекты. «Альбатрос» принимает до двух комплектов у порта и тратит по одному при снабжении игрока. Нажмите **M** для бумажной полётной карты с контурами островов, масштабом и ведомостью грузов. Её можно открыть напрямую через `?shot=arch_chart`. Прототипы портовой архитектуры и живописи собраны в [художественном справочнике](workshop/INTERBELLUM.md). Новый вылет начинает собственный цикл снабжения.

Между островами летают два гражданских рейса — двухмоторный пассажирский экспресс и малый местный самолёт. Дирижабль у западной мачты поворачивается носом вокруг причального узла. Осмотреть воздушную линию можно с камер `?shot=arch_airliner&hud=0` и `?shot=arch_airport&hud=0`, а крейсер и самолёт в одном кадре — с `?shot=arch_poster&hud=0`. Геометрия гражданской линии находится в `src/props/airLine.js`. У реки Лианы выросли рощи. Камера `?shot=arch_cascade&hud=0` показывает, где русло выходит на край сгенерированной скалы. На галереях крейсера находятся ещё две управляемые зенитки. Местная «Ласточка» соединяет аэродромы Булони и Дувра. У неё есть разбег, набор высоты, снижение, пробег, разворот и стоянка. Тележка и команда выходят к остановившемуся борту. Фазы рейса запускают четыре озвученные реплики. Для осмотра перрона откройте `?shot=arch_airfield&hud=0`, для проверки обеих посадок выполните `node scripts/check_civil_route.mjs`. Бортовые надписи, ряды окон и обшивку воспроизводит `python3 scripts/bake_airline_liveries.py`.


Fixed camera views: `?shot=arch_vagabond`, `arch_forest`, `arch_industrial`, `arch_panorama`, `arch_flight`, `arch_shipyard`.

This remains a prototype: desktop keyboard/mouse controls, no touch flight controls, no save system, preliminary mission pacing and audio. Dense imported vegetation and shadow passes still require a measured performance pass before release.

## Art direction pass

The shared style is painted golden sandstone, olive/yellow-green meadow tops, blue atmosphere and cool distance. `archipelagoLandmarks.js` adds the split abandoned shipyard beside the first route (broken bridge, tilted tower, wreck, wind pennant and swinging hook). `skyLife.js` adds sparse autumn leaves and distant birds. These scenery cues add no navigation rings or extra mission requirements.

### Небо и материалы
Рисованные облачные течения, расколотая луна с обломками, тёплая подсветка ангара и последовательные огни полосы. Общие текстуры стали, палубы и ткани находятся в `assets/textures/nomad/`.
Просмотр: `?shot=arch_sky&hud=0`, `?shot=arch_hangar&hud=0`.

### Строительство и проверки
B открывает вид сверху. ЛКМ выбирает свободное место на палубе; повторный ЛКМ, Enter или кнопка подтверждают установку. Зелёный силуэт разрешает строительство, красный объясняет причину запрета. 1–3 выбирают рекомендуемые места, Esc возвращает камеру.

Перед упаковкой автоматически проверяются пересекающиеся поверхности мира и моделей зданий. Команда вручную: `node scripts/validate_surfaces.mjs --with-glb`. Документация публикации: `deploy/README.md`.


### Four-aircraft hangar
The menu’s «Ангар · свободный вылет» starts in the powered hangar with all four original aircraft. Walk to a plane and press E; the ground crew moves it onto the runway. Press I or click the panel switch to start or stop the engine at rest. Holding W also starts it and then accelerates, Up/Space rotates, S brakes. Each variant has its own acceleration, rotation/liftoff speeds, mass and turn response. Cargo: hover and hold F to winch three crates, then land at home. Fighter: intercept two scouts. Attacker: destroy two flak positions. Bomber: bomb two fuel depots with F. The first tutorial mission remains a separate menu entry.

The period airframes use the original GLBs with fitted canopy frames, variant-specific propeller spinners and period liveries. The original four pin-up designs in `assets/textures/nomad/squadron-nose-art.webp` were generated for this project and normalized into one alpha atlas. Preview with `?shot=arch_airframe&airframe=fighter&hud=0` or use `cargo`, `attacker` and `bomber`.

Pre-release artifact gate: `node scripts/validate_artifacts.mjs`. Packaging runs it automatically.

Run `node scripts/validate_surfaces.mjs --with-glb` to diagnose overlapping surfaces. The report lists the mesh names, plane, overlap area and gap, including faces within a merged mesh and faces at an angle. It also checks wide surfaces separated by up to 7.5 cm, the gap range that previously hid the duplicate flight deck. The report is saved to `artifacts/deploy-20261114/surface-validation.json`. Run the checks with `--self-test` to verify the detector on synthetic geometry.

With Chromium installed for Playwright, run `node scripts/check_surface_views.cjs <game-url>` to check rendered frames of the deck, chalk coast, airfield and industrial harbour. The browser test checks depth instability, deck self-shadow and the daytime state of the lighthouse. The static geometry check runs during packaging. This browser command can run against a local build or the deployed game.


### Babylon 8 and static lighting
Engine and glTF loader are self-hosted, pinned to Babylon.js8.56.2; provenance and checksums: `vendor/babylon-version.json`. No engine CDN request. Native procedural mesh indices use Babylon clockwise front faces with outward physical normals. The generated terrain/top and cave shell now follow the same convention as the engine’s built-in meshes.

`node scripts/bake_static_lighting.mjs` traces24 cosine-weighted visibility rays and5 sun-disc rays at sampled vertices. Large walls/decks are subdivided at3m spacing without changing their shape. The offline cache covers27 static terrain/rock/architecture meshes of the shipped seed. PBR reads independent vertex irradiance and visibility attributes; repeated albedo UVs do not carry baked lighting. Moving carrier sunlight and aircraft remain dynamically lit. New procedural seeds compute missing vertex bakes in7ms work slices while loading. The cache is checked against all static occluder geometry before release. This is bounded diffuse occlusion, one-bounce colour transfer and static sun visibility, not full-scene path-traced GI; foliage, moving aircraft and newly constructed objects still rely on live lights/shadows.

Дальние железнодорожные станции и мосты можно осмотреть с камер `?shot=arch_viaduct&hud=0` (подвеска к аэростатам) и `?shot=arch_rotorbridge&hud=0` (винтовые гондолы). Камера `?shot=arch_granary&hud=0` обращена к зерновому причалу. Исторические фотографии экспериментальной техники открываются в игровом атласе по запросам Schienenzeppelin, Macon, PCA-2 и Do X.

На Меловой ветке Бичи-Хед — Дандженесс ходит пассажирский состав. В Котантене паровоз перевозит груз между мысом Ла-Аг и Барфлёром. Обе ветки отмечены на карте. Для облёта откройте `?shot=arch_channel_rail&hud=0`, для грузовой линии добавьте `&rail=freight`, для крупного плана поезда — `&detail=1`.

На сигнальной ветке рельсовый цеппелин «Стриж» идёт носом вперёд в обе стороны. Поворотные круги разворачивают его у конечных. Крупный вид вагона и кормового винта открывается через `?shot=arch_signal_rail&hud=0&detail=1`. Автожир «Чибис» и летающую лодку «Океан» можно встретить в свободном полёте и осмотреть через `?shot=arch_autogiro&hud=0` и `?shot=arch_flying_boat&hud=0`.

Пять гражданских воздушных маршрутов учитывают габариты скал, размах крыла и движение обломков. У рейса «Ласточки» свой заход на каждую из двух полос. До палубных зениток крейсера можно дойти по бортовым площадкам. E занимает установку, WASD поворачивает её, Space стреляет, G возвращает на площадку. Осмотр обеих установок доступен через `?shot=arch_deck_flak&hud=0` и `?shot=arch_deck_flak&side=port&hud=0`.

Вблизи облачные гряды имеют объём и глубину, вдали переходят в рисованные слои. Светлые вершины, полутон и холодная тень различаются по плотности облака и направлению солнца. Камера `?shot=arch_cloud&hud=0` показывает гряду сбоку, параметр `inside=1` помещает камеру внутрь, а `paint=0` возвращает прежний рисунок облаков. Низкое качество оставляет один ближний объём с меньшим числом шагов, раньше скрывает мелкую растительность и усиливает дальнюю дымку.

Работу экипажа видно с камер `?shot=arch_crew&hud=0`, `?shot=arch_deck_crew&hud=0` и `?shot=arch_ramp&hud=0`. Захваты рук привязаны к ручкам инструмента и багажа. Подъём колена, постановка стопы, работа с капотом и перевозка багажа проверяются в `validate_collisions.mjs --hangar` и `check_civil_route.mjs`.

В свободном полёте оба гражданских аэродрома принимают игрока на дозаправку и ремонт по **E** при заходе на полосу. Переходы у аэровокзалов ведут на острова. Команда `node scripts/validate_collisions.mjs --hangar` проверяет эти переходы, стыки трёх железнодорожных маршрутов и проход между ангаром и палубой «Бродяги» в обе стороны.

Обычные острова парят сами. Под кораблями и подвижными боевыми островами стоят подъёмные винты. На «Бродяге» три пары винтов, при запуске крейсера в первой миссии они постепенно набирают обороты. Камера `?shot=arch_propellers&hud=0` показывает подвеску и лопасти со стороны киля.

По аэростатному виадуку ходит местный паровоз с пассажирским вагоном и грузовой платформой. На соседней линии, через мост на винтах, курсирует двухвагонный пассажирский поезд. Оба состава останавливаются у платформ и возвращаются обратно. Ракурс `?shot=arch_train&hud=0` открывается у пролёта аэростатного виадука.

У виадука с аэростатами два берега построены из одной долины. Камера `?shot=arch_viaduct&hud=0` показывает городской гребень, поле и линию разлома. Карта участков и фактура стенки генерируются командой `python3 scripts/bake_viaduct_valley.py` (Pillow).

Два лесных острова с озёрами расположены у ближнего архипелага и вдоль маршрута первой миссии. Ракурс `?shot=arch_lake&hud=0` открывает ближнее озеро. Очертания берега одновременно задают рельеф котловины и границу воды. Для дальних лесов движок прореживает деревья.

В альпийских массивах, на части малых островов и дрейфующих скал встречается розовый гранит. Его зерно из полевого шпата, кварца и слюды рисует скрипт `scripts/bake_granite.py`.

При подборе цвета смотрим на технику с высоты полёта. Тёмная окантовка оболочки дирижабля держит силуэт на кремовых облаках, а освещённая парусина выделяется в синем просвете. Для проверки в игре есть ракурсы `?shot=arch_airliner&hud=0` и `?shot=arch_viaduct&hud=0`.

Вдоль фарватера и рядом с крейсером дрейфуют тринадцать необитаемых скал. Камера `?shot=arch_crags&hud=0` показывает ближнюю группу. У малых островов обрыв повторяет кромку поверхности. Текстуру полей и дорог для дальних поселений собирает `python3 scripts/bake_headland_fields.py`.

В [разделе «Прототипы игры»](https://locia.work/nomad/src/content/atlas.html?prototypes) можно найти образец по игровому названию. Источники и привязки лежат в [gamePrototypes.js](src/content/gamePrototypes.js). При добавлении модели, иллюстрации, материала из набора `nomad` или генератора декора добавьте карточку либо укажите файл у существующего образца. Команда `node workshop/check.mjs` проверяет покрытие.

[Пролёт от мельницы к зерновому причалу](https://locia.work/nomad/?shot=arch_mill_port&hud=0) проходит через посёлок у Булони. Три картины с репродукциями и музейными источниками собраны в [разделе «Живопись»](https://locia.work/nomad/src/content/atlas.html?painting).

У мельницы растёт зрелая рожь и полевые дубы. На [озере Ардр](https://locia.work/nomad/?shot=arch_lake&hud=0) берега пологие, у воды растёт ольха. На [Юэльгоа](https://locia.work/nomad/?shot=arch_highland&hud=0) плечи склона поднимаются над озером и заняты хвойным лесом. Оба озера обозначены на бортовой карте.

У шести управляемых самолётов собственные параметры винта и время раскрутки. Разбег и тяга в полёте зависят от оборотов и скорости потока вдоль оси. На остановленном двигателе поток может вращать винт и замедлять самолёт. За штурвалом крейсера Space и C меняют тягу подъёмных винтов.


В свободном полёте у ворот ангара стоят палубный биплан «Рыба-меч» по мотивам Fairey Swordfish и пикировщик «Поморник» по мотивам Blackburn Skua. Подход к борту и E выбирают машину. T отделяет игровую воздушную торпеду, S включает воздушный тормоз пикировщика, F сбрасывает бомбу. У «Осы» Shift+E выбирает картографическую съёмку, затвор открывается клавишей P. Каботажный сухогруз идёт между портами, буксир курсирует около промышленного причала. Обе модели самолётов собирает `scripts/bake_naval_aircraft.py` (NumPy и trimesh). Источники, изображения и игровые виды доступны в атласе, разделы «Классы самолётов» и «Прототипы игры».

У каждой воздушной станции есть грузовая набережная с переходом к аэродрому. В Булони сухогруз 18 секунд стоит под красным семафором, пока сверяют накладную. Кран ждёт снятия пломбы. Затем открываются створки трюма и начинаются 22 секунды грузовых работ. Мука идёт из Булони в Дувр, запчасти — обратно. Трюм сухогруза и загрузка «Ласточки» учитываются отдельно. Клавиша M открывает ведомость с текущим состоянием причала. Камеры `?shot=arch_port_inspection&hud=0` и `?shot=arch_east_quay&hud=0` показывают досмотр и работу крана соответственно.

В первой миссии «Ласточка» остаётся на земле, и в фарватер выходит резервный транспорт. Эсминец слышит его позывной и требует посадку для проверки. Правило записано в ведомости фарватера на карте. Две реплики в ролике и два сообщения о досмотре озвучены локальным синтезом речи и пропущены через фильтр радиоканала.

Два берега Ла-Манша собраны из островов, расставленных по участкам береговой линии Natural Earth. На листе север наверху. Пунктир показывает берег до разлома. Остров Уайт и Бичи-Хед выделяются белой краской и пастбищами, Дандженесс низкий и галечный, у мыса Ла-Аг обнажён гранит, над меловыми обрывами Этрета лежат поля. Общий вид открывается через `?shot=arch_channel&hud=0`. У Бичи-Хеда и Этрета лежат остовы, ещё три секции дрейфуют в проливе. Камеры `?shot=arch_wrecks&hud=0` и `?shot=arch_wrecks&drift=1&hud=0` показывают их вблизи.

Атлас интербеллума открывается из главного меню. Раздел «Техника „Бродяги“» включает цветные ракурсы и ортогональные проекции, снятые с игровых мешей в Babylon.js. Исторические листы, авторы и лицензии описаны в `src/content/references.js`. Выставочный плакат доступен из атласа. Верхняя иллюстрация создана встроенным ImageGen по игровому кадру крейсера и «Осы». Нижние карточки составлены из игровых рендеров. Ориентир оформления — [плакаты Imperial Airways в собрании Smithsonian](https://www.si.edu/object/imperial-airways-travel-comfort%3Anasm_A19900591000).
