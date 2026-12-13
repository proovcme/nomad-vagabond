# Бродяга

Браузерная игра по мотивам Project Nomads на Babylon.js 8.56.2. Летающие острова, винтовая авиация межвоенной Европы и авианесущий крейсер «Бродяга».

[Играть](https://locia.work/nomad/) · [Галерея кораблей](https://locia.work/nomad/src/content/fleet.html) · [«Бродяга» в разрезе · 3D](https://locia.work/nomad/src/content/cruiser.html) · [Открыть атлас](https://locia.work/nomad/src/content/atlas.html) · [Мастерская игры](#мастерская-игры) · [Как пополнить атлас](#атлас-интербеллума)

## Запуск игры

Из корня проекта запустите `python3 scripts/dev_server.py` и откройте [локальную игру](http://127.0.0.1:5188/). Для запуска достаточно Python 3 и настольного браузера с WebGL. Движок, модели и изображения поставляются в репозитории.

В меню две сюжетные главы и свободный вылет.

- **Туманный фарватер.** Вы начинаете в воздухе на грузовом самолёте. Уходите от эсминца через туманный архипелаг, следуйте радиоориентирам и отыщите крейсер на камнях. Сядьте на палубу, подайте аварийное питание, запустите подъёмные машины и дайте залп по преследователю. Для посадки и действий у механизмов нажимайте **E**, когда появится подсказка.
- **Перехват у Дувра.** Вы ведёте штурмовик против линкора «Колосс» и его эскорта Tribal. «Бродяга» поддерживает вас огнём. Клавиша **T** запускает воздушную торпеду по эскорту, а после его потопления — по флагману. Цель главы — потопить «Колосс».
- **Ангар · свободный вылет.** В ангаре стоят грузовой самолёт, истребитель, штурмовик и бомбардировщик. Подойдите к выбранной машине и нажмите **E**. На полосе клавиша **I** или выключатель на приборной доске запускает и глушит мотор на стоянке. Удержание **W** запускает мотор и начинает разбег. У каждого борта своя управляемость и работа. Полный список клавиш доступен в меню «Управление» и по **F1**.

На «Бродягу» заходите со стороны кормы вдоль оси полосы. Когда появится подсказка, нажмите **E** для помощи при заходе. До касания повторное **E** возвращает управление, а **W** позволяет уйти на второй круг. Вручную выпустите шасси клавишей **L** на самолётах с убираемым шасси, выровняйте крылья и плавно снижайтесь. После касания **S** сокращает пробег. Пилот выходит в ангар после полной остановки.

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

Пункт **06 · Галерея самолётов** открывает [четыре самолёта и дирижабль](src/content/aircraft.html). В объёме потяните мышью для вращения. В профиле, на виде сверху и в разрезе можно наложить чертёж, изменить прозрачность и сдвинуть оба изображения вместе. В режиме «Сравнить» все пять профилей показаны в одном масштабе.

| Модель | Источник для сверки | Что рассмотреть |
|---|---|---|
| Dornier Do X | [NACA TM 546, рис. 9–11](https://ntrs.nasa.gov/api/citations/19930092446/downloads/19930092446.pdf#page=29) | Три палубы, тандемные мотогондолы. Тот же корпус у «Океана» в игре. |
| Junkers G 38 | [NACA AC 116, рис. 1–2](https://ntrs.nasa.gov/api/citations/19930090392/downloads/19930090392.pdf#page=17) | Проход к моторам внутри крыла. На рисунке размах 45 м, в таблице 44 м. Использован рисунок. |
| Stipa-Caproni | [NACA TM 753, рис. 7](https://ntrs.nasa.gov/api/citations/19930094664/downloads/19930094664.pdf#page=13) | Полый фюзеляж и открытые кабины. Метки в канале показывают направление потока. |
| [«Звено»](src/content/aircraft.html#zveno) | [FM 30-34, стр. 73](https://allamericanscp.org/wp-content/uploads/2021/05/fm30-34-identification-of-soviet-russian-aircraft-.pdf#page=76) | [Группа ноября 1935 года](https://avia-museum.narod.ru/russia/vakhmistrov_zveno.html). Для обзора можно развести пять машин вокруг ТБ-3. На архивном листе показан только носитель с другим шасси. |
| [USS Akron](src/content/aircraft.html?mode=cut#akron) | [NACA TR 443, таблица I](https://ntrs.nasa.gov/api/citations/19930091517/downloads/19930091517.pdf#page=13) | Оболочка по радиусам сечений. В разрезе можно опустить биплан из ангара и вернуть его на борт. Интерьеры реконструированы для игры. |

Сканы страниц из NASA NTRS и справочника FM 30-34 хранятся в `assets/encyclopedia/aircraft`. Номера страниц, начало координат и отдельный масштаб каждой проекции заданы в [aircraftRecords.js](src/content/aircraftRecords.js). Окраска, обстановка и анимация реконструированы. Для проверки галереи при запущенном локальном сервере и установленном Playwright выполните `URL=http://127.0.0.1:5196/ node scripts/review_aircraft.cjs`. Скриншоты сохраняются в `artifacts/aircraft`.

Пункт **05 · Галерея кораблей** открывает девять судов. Выберите корабль в нижнем ряду, затем «Разрез» и отсек. Переключение между судами сохраняет режим. «Сравнить» показывает два корпуса в общем масштабе. Размеры относятся к игровым моделям.

В режиме «Чертёж» можно совместить профили или показать их один над другим. «Бродяга» сопоставляется с архивным листом S-511-4. Для остальных семи судов схема строится по геометрии модели. У «Колосса» и эсминца есть дополнительное сравнение с силуэтом Nelson и профилем Tribal с подгонкой по длине. Расположение помещений, масштаб времени, запасы и показания приборов служат игровой экспозиции.

[«Чайка» в разрезе](https://locia.work/nomad/src/content/fleet.html?cut#carrier) · [Чертёж «Колосса»](https://locia.work/nomad/src/content/fleet.html?mode=drawing#colossus) · [Кот Боцман](https://locia.work/nomad/src/content/cruiser.html#cat)

В разрезе можно включить и остановить машины, слить и снова набрать водяной балласт, приблизить кормовой винт и найти корабельного кота. Кнопки сцен доступны в объёме, профиле и разрезе. На «Бродяге» отдельно действуют грузовой и самолётный подъёмники. После вылета появляется кнопка «Посадка». Внутренние механизмы башни закрыты. Home возвращает общий вид, Esc закрывает просмотр.

[Остров и рубки](https://locia.work/nomad/src/content/cruiser.html#bridge) · [Машины](https://locia.work/nomad/src/content/cruiser.html#machines) · [Дымоходы](https://locia.work/nomad/src/content/cruiser.html#flues) · [Валопровод](https://locia.work/nomad/src/content/cruiser.html#stern) · [Оба винта](https://locia.work/nomad/src/content/cruiser.html#screws)

За штурвалом, в полёте и пешком виден один и тот же корпус из атласа. Шесть стоянок идут вдоль ангара. На полётную палубу ведут трап и лифт.

Продольный разрез проходит по оси корпуса. Для боковой надстройки выберите «Мостик» и «Рубки крупно». Здесь плоскость среза проходит через «остров». Показания приборов связаны с работой машин. В режиме «Машины» можно приблизить котёл, турбины и конденсатор, включить подсветку потоков, замедлить движение вчетверо или остановить анимацию. Время пуска сжато. Проценты отражают долю рабочего режима в анимации. Система собрана по аналогии с котлами Queen Mary, турбоэлектрической установкой Normandie и двумя валами Viceroy of India. Ссылки на источники находятся в окне «Источники».

Основной ориентир — [лист S-511-4 от 19 декабря 1939 года](assets/encyclopedia/s511-04.jpg). У выставочной модели длина со свесом около 199 м. Её корпус построен отдельно по профилю и плану листа. Котельные чередуются с машинными залами. Планировку жилых палуб и цистерн подсказал [разрез USS Monterey, лист 6](https://maritime.org/doc/plans/cvl26.pdf#page=6). В полётной игре остался корпус длиной около 197 м. Ангар остался на отметке 3,38 м. Взлёт и посадка идут на верхней палубе на отметке 21,73 м. Для разреза добавлены жилые и машинные помещения, недоступные пешком. В игре подъём самолёта проходит за кадром.

Книга открывается из главного меню и из паузы. Общий поиск охватывает историю эпохи и мир «Бродяги». В разделах «Авиация» и «Корабли» можно рассмотреть историческую технику и открыть иллюстрацию в полном размере. Из статьи о Tribal можно перейти к игровому эсминцу и вернуться к архивному чертежу. Параметр `?card=название` открывает конкретную статью. Исторические рабочие заметки доступны в мастерской. [Читать атлас](https://locia.work/nomad/src/content/atlas.html)

Статьи о Данциге, Монтрё, таможне и стройке плотины Гувера опираются на книгу Громского и Чаусова и первичные документы. В статье об авиапочте есть снимок погрузки в Junkers-Larsen. Раздел «В мире „Бродяги“» связывает исторический сюжет с правилами рейсов, станциями и досмотром в игре. [Каталог новых статей](src/content/interbellumTransport.js)

Чтобы добавить карточку:

1. Добавьте статью в [каталог](src/content/references.js) по образцу соседней записи. Укажите категорию, название, дату, текст, рабочую заметку или связь с игрой, источник, ссылку и сведения о правах.
2. Поместите изображения в [папку иллюстраций](assets/encyclopedia/). Для серии фото и чертежей заполните `gallery`. У каждой иллюстрации есть имя файла, подпись, автор или архив, ссылка на источник и условия использования. Карточка Tribal показывает, как отдельно указать источник статьи и происхождение каждого изображения.
3. Выполните `npm run workshop:check`. Откройте карточку в [локальном атласе](http://127.0.0.1:5188/src/content/atlas.html) и проверьте подписи и полноразмерные изображения.

## Плакатная обработка и развёртка крейсера

Кадр `?shot=arch_poster&hud=0` показывает «Бродягу» и самолёт сопровождения. Добавьте `&paper=0`, чтобы сравнить фактуру бумаги при той же цветокоррекции, или `&poster=0`, чтобы отключить весь проход. На низком качестве зерно отключено. На крупном плане `?shot=arch_wear&hud=0` можно рассмотреть ремонтные листы и UV-швы надстройки.

В небе архипелага по умолчанию включена палитра плаката из меню. Крупные пятна света, тёмно-синие тени и тонкие светлые кромки видны в полёте и в ангаре. На низком качестве обработка кадра сохраняет палитру и полутона, но пропускает прорисовку контуров и зерно. Параметр `?print=0` возвращает прежний вид.

На «Бродяге» и «Осе» неровный край тени и сухие мазки рассчитываются в координатах модели. Добавьте `&brush=0`, чтобы сравнить освещение при той же обработке кадра и той же палитре неба. Вершины носа крейсера и крыла «Осы» хранят расстояния до границы тени и светлой кромки. Параметр `&light=0` отключает эту форму света. Её хорошо видно в ракурсах `arch_poster`, `arch_wear` и `arch_airframe&airframe=fighter`.

В районе старта «Бродяги» две гряды на разной высоте обрамляют крейсер. С дальнего расстояния видны рисованные силуэты, вблизи проявляется объём. Параметр `clouds=0` отключает обе гряды.

Пробный режим `?shot=arch_poster&hud=0&clouds=3d` показывает объёмные гряды с фиксированной ориентацией. Добавьте `&flyby=1` для облёта и прохода за «Осой» сквозь верхнюю гряду. В обычной игре режим включается через `?clouds=3d`. Он загружает дополнительно около 2,9 МБ. Если браузер не поддерживает WebGL 2 или DecompressionStream, остаётся стандартный вариант.

У «Осы» цвета обшивки, эмблем и отделки хранятся в слое `Livery` в Blender. Бортовая карта крейсера хранит в RGB окислы, швы с потёками и тон краски. Её пересобирает скрипт `scripts/bake_vagabond_wear.py`.

### Модели Blender

[«Оса»](workshop/blender/Osa.blend) и [«Бродяга»](workshop/blender/Brodyaga.blend) подготовлены в Blender 5.3.1. Единица длины равна метру. Скрипт переводит оси в glTF при экспорте. Для сборки из корня проекта выполните

```sh
blender -b workshop/blender/Osa.blend --python-exit-code 1 -P workshop/blender/export.py
blender -b workshop/blender/Brodyaga.blend --python-exit-code 1 -P workshop/blender/export.py
blender -b workshop/blender/Dover.blend --python-exit-code 1 -P workshop/blender/export.py
blender -b workshop/blender/Boulogne.blend --python-exit-code 1 -P workshop/blender/export.py
blender -b workshop/blender/Bellevue.blend --python-exit-code 1 -P workshop/blender/export.py
blender -b workshop/blender/Northlight.blend --python-exit-code 1 -P workshop/blender/export.py
blender -b workshop/blender/Navigator.blend --python-exit-code 1 -P workshop/blender/export.py
blender -b workshop/blender/Crew.blend --python-exit-code 1 -P workshop/blender/export.py
blender -b workshop/blender/Channel1938.blend --python-exit-code 1 -P workshop/blender/export.py
blender -b workshop/blender/Flotilla.blend --python-exit-code 1 -P workshop/blender/export.py
```

В восьми сценах с цветовым слоем `Unshaded` он хранит исходную краску. После правок геометрии или краски пересчитайте контактные тени командой `blender -b workshop/blender/Dover.blend --python-exit-code 1 -P workshop/blender/bake_relief.py`, подставив нужное имя сцены. Скрипт перезапишет слой `Livery`, сохранит сцену и соберёт GLB. Для города канал U развёртки `Masonry` равен единице на кладке и кровле, нулю на ткани, стекле и вывесках. Развёртка деревьев хранит смещения от ствола.

[Флотилия](workshop/blender/Flotilla.blend) содержит восемь вариантов корпусов для семи типов кораблей. Имена объектов и локальные начала координат связывают их с игровыми палубами, винтами и экипажем. Облёт кораблей можно посмотреть по адресу `?shot=arch_flotilla&hud=0`. Параметр `&ships=0` возвращает исходные корпуса. Крейсер «Бродяга» хранится в отдельной сцене.

[Плакат выставки](assets/encyclopedia/brodyaga-interbellum-poster.webp) собирается из моделей обеих галерей и игровых изображений. При запущенном сервере выполните `URL=http://127.0.0.1:5188/ node workshop/poster/print.cjs`. Для исходной вёрстки нужны Chromium из Playwright и шрифт DIN Condensed Bold с кириллицей. Переменная `CHROMIUM_PATH` позволяет указать путь к браузеру.

[Техника Ла-Манша](workshop/blender/Channel1938.blend) собрана в одной сцене. [Источники и игровые допущения](workshop/blender/Channel1938.md) приведены отдельно. Положение объектов в мастерской можно менять. В игре важны их имена, локальные начала координат, применённые повороты и масштаб, а также цветовой слой `Livery`. Все маршруты используют одну копию геометрии каждого образца. Винты самолётов, люк почтовой машины, колёса наземной техники и тяги паровоза остаются в игровых узлах.

Для обзора откройте `?shot=arch_transport&hud=0`. Параметр `subject` фиксирует одну сцену из списка `goods`, `rail`, `tanker`, `tractor`, `turret`, `radar`, `feeder`, `express`. Для сравнения с прежними моделями добавьте `&transport=0`.

В [Дувре](workshop/blender/Dover.blend) и [Булони](workshop/blender/Boulogne.blend) геометрия скал и кварталов из Blender подстраивается под игровой рельеф. Откройте `?shot=arch_ports&hud=0` для облёта обоих городов. Для отдельного города выберите `arch_dover_port` или `arch_boulogne_port`. Сравнить с прежним видом можно через `&ports=0`.

Верхний обод `Strata` состоит из 112 вершин на нулевой высоте. Радиусы эллипсов равны 102 × 66 м в Дувре и 118 × 87 м в Булони. У каждого квартала есть скрытая оболочка с суффиксом ` proxy`. Перемещайте её вместе со зданиями. Вертикальная координата начала объекта задаёт высоту террасы над самой высокой точкой участка. У деревьев `Promenade Gardens` смещения вершин относительно ствола хранятся в первом UV-слое. Проверить стык берегов и свободное место для посадки можно командой `node scripts/validate_ports.mjs`.

В плакатном режиме два малых острова загружаются из Blender. [Бельвю](workshop/blender/Bellevue.blend) — город с аркадой и смотровой башней. [Северный огонь](workshop/blender/Northlight.blend) — деревня с маяком и колокольней. Скала `Strata` и скрытая оболочка зданий `Envelope` участвуют в проверке столкновений. При изменении домов поправьте и оболочку. Сохраните имена объектов, слой цвета `Livery` и начало координат. Острова вращаются вместе с застройкой. До завершения загрузки и при ошибке остаётся процедурная версия.

Облёт обеих сцен доступен по `?shot=arch_islands&hud=0`. У ракурсов `?shot=arch_bellevue&hud=0` и `?shot=arch_northlight&hud=0` есть параметры `angle` в градусах и `close=1` для фасадов. Для сравнения с прежними островами добавьте `&islands=0`.

[Пилот](workshop/blender/Navigator.blend) использует скелет из 65 костей и 19 клипов исходной модели. При экспорте сохраняйте имена костей и действий. В игре шарф и сумка следуют за скелетом. [Фотографии и музейные описания лётной одежды 1930-х](workshop/blender/Flightwear.md) поясняют выбор деталей. [Команда и прохожие](workshop/blender/Crew.blend) собраны из восьми пар объектов с суффиксами `head` и `coat`. Их центры совпадают с суставами шеи и корпуса. В игре положение рук, ног и складки рукавов зависят от движения. Для сравнения с прежними моделями добавьте `&people=0`.

Обзор персонажей запускается через `?shot=arch_people&hud=0`. Портрет пилота доступен через `?shot=arch_hero&close=1&hud=0`. В [просмотрщике](character_viewer.html) можно отдельно проверить движения героя.

Облачные гряды собраны в [Clouds.blend](workshop/blender/Clouds.blend). В коллекциях `High` и `Low` перемещайте, поворачивайте и масштабируйте единичные сферы в объектном режиме без применения трансформаций. Параметр `blend_m` задаёт ширину слияния в метрах. Скрипт использует трансформации объектов и запекает расстояние до поверхности и освещённость в два канала трёхмерной текстуры. Для пересборки файлов `assets/models/cloud-*.bin` выполните

```sh
blender -b workshop/blender/Clouds.blend --python-exit-code 1 -P workshop/blender/bake_clouds.py
```

В GLB попадает коллекция `Game`. Сохраняйте имена объектов, материалов и центры вращения. В файле самолёта `airframe` определяет места навигационных огней, `propeller_L` задаёт ось винта, `gear_L`, `gear_R` и `gear_tail` определяют контакт с палубой. Игра скрывает `Osa pilot` на стоянке. Игровая модель лежит в `assets/aircraft/osa.glb`. В других ролях, включая разведчик, используется прежняя модель.

В файле крейсера коллекция `Deck · game fittings` показывает расположение палубных деталей при моделировании. Игра собирает их отдельно, включая подвижные винты. Оболочка `assets/models/brodyaga.glb` заменяет видимые части корпуса и надстройки после загрузки. У игровой палубы и коллизий своя геометрия, поэтому большие изменения габаритов требуют сверки с `src/props/flightDeckCruiser.js`. Если загрузка прервётся, останется встроенная модель.

Для проверки материалов в обычных сценах используйте `?shot=arch_city&hud=0` для городского пролёта и `?shot=arch_ramp&hud=0` для пассажирского перрона. На перроне и грузовой набережной рисунок бетона привязан к метрам модели.

Фактура скал строится из общей карты `painted-cliff.webp`, которую можно пересобрать командой `python3 scripts/bake_painted_cliff.py`. Цвет граней зависит от направления игрового солнца. Камеры `?shot=arch_channel&shore=chalk&hud=0` и `?shot=arch_crags&hud=0` показывают меловой берег и дрейфующие обломки. Параметр `&paint=0` возвращает прежнее освещение и фактуру скал.

Развёртка брони строится по плоскостям панелей в масштабе модели. Команда `node scripts/validate_surfaces.mjs --report /tmp/nomad-surfaces.json` проверяет длины рёбер в UV и ищет наложения поверхностей. Маску ржавчины для бортовой развёртки можно пересобрать командой `python3 scripts/bake_vagabond_wear.py` с NumPy и Pillow.

## World generation

`src/islandGenerator.js` generates seeded forest/industrial cap and keel geometry with a shared closed edge, an analytic matching height field and material blending. Each island is8960 triangles and two terrain draws. Main base uses a unified SDF rock shell with a cave and stair channel (`src/rockShell.js`), about29k triangles, generated in~0.12s in the measured local Node run.

Rock materials use a shared generated painted albedo and triplanar projection at a fixed metre scale. Lighting uses a local prefiltered HDR environment, neutral tone mapping and a single gamma path. Clouds use an atmosphere shader rather than sphere stacks; damaged-engine smoke uses soft alpha billboards.

## Поиск мерцания поверхностей (z-fighting)

В игре и в [разрезе крейсера](src/content/cruiser.html?zfight=1) нажмите **F8** (на Mac также **Fn + F8**) или добавьте к адресу `?zfight=1` (после других параметров — `&zfight=1`). Если разрез открыт внутри меню, сначала щёлкните по модели.

1. Выберите ракурс и нажмите **Снимок**. Анализ выполняется в отдельном потоке по запросу. Пока показан кадр, игра продолжает идти.
2. Красным отмечены почти совпавшие поверхности (зазор по глубине менее 0,15 мм), жёлтым — зазоры в пределах двух шагов буфера глубины при текущей проекции. Щёлкните по паре имён, чтобы увидеть только её. **Все** возвращает общую картину, **⇆** переносит панель.
3. **JSON ↓** сохраняет параметры кадра, имена и ID объектов, номера и локальные координаты пары треугольников, площадь в пикселях и диапазон зазоров. **К игре** возвращает живую камеру. Повторите замер под другим углом и с другого расстояния.

Инспектор оценивает риск по двум ближайшим почти параллельным поверхностям в каждом пикселе снимка (до 1440 × 1000). Он выводит пары от четырёх пикселей, включая конфликты внутри одной объединённой модели. Скрытые слои, прозрачность, маски, скелетные деформации, морфинг, thin instances, составные материалы, смещения глубины и треугольники, пересекающие плоскость глаза, не проверяются. Изменения вершин в шейдерах не воспроизводятся. Число срабатываний в движущейся сцене зависит от момента снимка.

Для серии снимков нужен запущенный сервер, Playwright и Chromium. Без списка камер проверяются разрез и пять игровых видов. Флаг `--world` открывает каждый игровой ракурс в новой вкладке, включая четыре входа через главное меню, варианты транспорта и побережья. Полноэкранная карта исключена. Флаг `--strict` возвращает ненулевой код при любом найденном риске. Снимки, JSON и `summary.json` сохраняются в `artifacts/zfight/sweep/`. Откройте `index.html` из этой папки и выберите строку, чтобы обвести конфликт на снимке. Путь можно изменить через `DEPTH_OUTPUT`, исполняемый файл браузера — через `CHROMIUM_PATH`.

```sh
node scripts/scan_depth.cjs http://127.0.0.1:5188/ atlas --strict
node scripts/scan_depth.cjs http://127.0.0.1:5188/ arch_upper arch_bays arch_mill
```

Без браузера `node scripts/check_depth_scan.mjs` проверяет алгоритм на контрольных сценах. `node scripts/validate_surfaces.mjs --atlas` проверяет геометрию разреза в обоих положениях лифтов и здания портов, включая скрытые поверхности. Для проверки мира и моделей зданий используйте `node scripts/validate_surfaces.mjs --with-glb`. Эти проверки входят в сборку.

## Checks

Для проверки модели из меню запустите `node scripts/check_cruiser.cjs http://127.0.0.1:5188/` с доступным Playwright. Тест проверяет сравнение профилей, запуск и остановку машин, эффекты, оба лифта, вылет, посадку и возврат самолёта в ангар.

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

The cargo, attacker and bomber use the original GLBs with fitted canopy frames, variant-specific propeller spinners and period liveries. The original four pin-up designs in `assets/textures/nomad/squadron-nose-art.webp` were generated for this project and normalized into one alpha atlas. Preview with `?shot=arch_airframe&airframe=fighter&hud=0` or use `cargo`, `attacker` and `bomber`.

Pre-release artifact gate: `node scripts/validate_artifacts.mjs`. Packaging runs it automatically.

Run `node scripts/validate_surfaces.mjs --with-glb` to diagnose overlapping surfaces. The report lists the mesh names, plane, overlap area and gap, including faces within a merged mesh and faces at an angle. It also checks wide surfaces separated by up to 7.5 cm, the gap range that previously hid the duplicate flight deck. The report is saved to `artifacts/deploy-20261114/surface-validation.json`. Run the checks with `--self-test` to verify the detector on synthetic geometry.

With Chromium installed for Playwright, run `node scripts/check_surface_views.cjs <game-url>` to check rendered frames of the deck, chalk coast, airfield and industrial harbour. The browser test checks depth instability, deck self-shadow and the daytime state of the lighthouse. The static geometry check runs during packaging. This browser command can run against a local build or the deployed game.


### Babylon 8 and static lighting
Engine and glTF loader are self-hosted, pinned to Babylon.js8.56.2; provenance and checksums: `vendor/babylon-version.json`. No engine CDN request. Native procedural mesh indices use Babylon clockwise front faces with outward physical normals. The generated terrain/top and cave shell now follow the same convention as the engine’s built-in meshes.

`node scripts/bake_static_lighting.mjs` traces24 cosine-weighted visibility rays and5 sun-disc rays at sampled vertices. Large walls/decks are subdivided at3m spacing without changing their shape. The offline cache covers 25 static terrain/rock/architecture meshes of the shipped seed. PBR reads independent vertex irradiance and visibility attributes; repeated albedo UVs do not carry baked lighting. Moving carrier sunlight and aircraft remain dynamically lit. New procedural seeds compute missing vertex bakes in7ms work slices while loading. The cache is checked against all static occluder geometry before release. This is bounded diffuse occlusion, one-bounce colour transfer and static sun visibility, not full-scene path-traced GI; foliage, moving aircraft and newly constructed objects still rely on live lights/shadows.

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

Атлас интербеллума открывается из главного меню и из паузы. В разделе [«Острова и порты»](https://locia.work/nomad/src/content/atlas.html?islands) собраны виды берегов, пристаней, аэродромов и городов. В разделе [«Люди»](https://locia.work/nomad/src/content/atlas.html?people) можно рассмотреть пилота, механиков и палубную службу. Поиск учитывает подписи к игровым видам. В отдельной вкладке можно скопировать адрес выбранной статьи. Раздел «Техника „Бродяги“» включает цветные ракурсы и ортогональные проекции, снятые с игровых мешей в Babylon.js. Исторические листы, авторы и лицензии описаны в `src/content/references.js`. Выставочный плакат доступен из атласа. Верхняя иллюстрация создана встроенным ImageGen по игровому кадру крейсера и «Осы». Нижние карточки составлены из игровых рендеров. Ориентир оформления — [плакаты Imperial Airways в собрании Smithsonian](https://www.si.edu/object/imperial-airways-travel-comfort%3Anasm_A19900591000).
