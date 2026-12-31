// One city per line: Name|Country|State or province|latitude|longitude  (south and west are negative)
// Every city can be a guess, a start or a destination. In this order:
//   United States, main city of the top 50 metro areas by population (2025 estimate): 50
//   United States, others in the top 50 by land area among cities of 100,000 or more, without suburbs of the above: 21, minus 4 little-known ones
//   Mexico, main city of the top 20 metro areas by population (2020 census): 20
//   Canada, main city of the top 10 metro areas by population (2021 census): 10, minus Kitchener
//   Well-known cities just outside those rankings, added by hand: 7
// Rankings: Wikipedia, December 2026. Names must be unique.
const CITY_DATA = `
New York|United States|New York|40.71|-74.01
Los Angeles|United States|California|34.05|-118.24
Chicago|United States|Illinois|41.88|-87.63
Dallas|United States|Texas|32.78|-96.80
Houston|United States|Texas|29.76|-95.37
Atlanta|United States|Georgia|33.75|-84.39
Washington|United States|D.C.|38.91|-77.04
Miami|United States|Florida|25.76|-80.19
Philadelphia|United States|Pennsylvania|39.95|-75.17
Phoenix|United States|Arizona|33.45|-112.07
Boston|United States|Massachusetts|42.36|-71.06
Riverside|United States|California|33.95|-117.40
San Francisco|United States|California|37.77|-122.42
Detroit|United States|Michigan|42.33|-83.05
Seattle|United States|Washington|47.61|-122.33
Minneapolis|United States|Minnesota|44.98|-93.27
Tampa|United States|Florida|27.95|-82.46
San Diego|United States|California|32.72|-117.16
Denver|United States|Colorado|39.74|-104.99
Orlando|United States|Florida|28.54|-81.38
Charlotte|United States|North Carolina|35.23|-80.84
Baltimore|United States|Maryland|39.29|-76.62
St. Louis|United States|Missouri|38.63|-90.20
San Antonio|United States|Texas|29.43|-98.49
Austin|United States|Texas|30.27|-97.74
Portland|United States|Oregon|45.52|-122.68
Sacramento|United States|California|38.58|-121.49
Pittsburgh|United States|Pennsylvania|40.44|-79.98
Las Vegas|United States|Nevada|36.17|-115.14
Cincinnati|United States|Ohio|39.10|-84.51
Kansas City|United States|Missouri|39.10|-94.58
Columbus|United States|Ohio|39.96|-83.00
Indianapolis|United States|Indiana|39.77|-86.16
Nashville|United States|Tennessee|36.16|-86.78
Cleveland|United States|Ohio|41.50|-81.69
San Jose|United States|California|37.34|-121.89
Virginia Beach|United States|Virginia|36.85|-75.98
Jacksonville|United States|Florida|30.33|-81.66
Providence|United States|Rhode Island|41.82|-71.42
Raleigh|United States|North Carolina|35.78|-78.64
Milwaukee|United States|Wisconsin|43.05|-87.95
Oklahoma City|United States|Oklahoma|35.47|-97.52
Louisville|United States|Kentucky|38.26|-85.75
Richmond|United States|Virginia|37.54|-77.44
Memphis|United States|Tennessee|35.15|-90.05
Salt Lake City|United States|Utah|40.76|-111.89
Fresno|United States|California|36.75|-119.77
Birmingham|United States|Alabama|33.52|-86.81
Grand Rapids|United States|Michigan|42.96|-85.67
Hartford|United States|Connecticut|41.76|-72.67
Anchorage|United States|Alaska|61.22|-149.90
Lexington|United States|Kentucky|38.05|-84.50
El Paso|United States|Texas|31.76|-106.49
Tucson|United States|Arizona|32.22|-110.97
Huntsville|United States|Alabama|34.69|-86.56
Colorado Springs|United States|Colorado|38.86|-104.61
Tulsa|United States|Oklahoma|36.13|-95.94
Albuquerque|United States|New Mexico|35.08|-106.65
New Orleans|United States|Louisiana|29.95|-90.07
Corpus Christi|United States|Texas|27.74|-97.40
Wichita|United States|Kansas|37.69|-97.34
Montgomery|United States|Alabama|32.37|-86.30
Omaha|United States|Nebraska|41.29|-95.94
Mobile|United States|Alabama|30.67|-88.10
Bakersfield|United States|California|35.37|-119.02
Lubbock|United States|Texas|33.59|-101.84
Chattanooga|United States|Tennessee|35.05|-85.31
Mexico City|Mexico|CDMX|19.43|-99.13
Monterrey|Mexico|Nuevo Leon|25.69|-100.32
Guadalajara|Mexico|Jalisco|20.66|-103.35
Puebla|Mexico|Puebla|19.03|-98.18
Toluca|Mexico|State of Mexico|19.29|-99.66
Tijuana|Mexico|Baja California|32.51|-117.04
Leon|Mexico|Guanajuato|21.12|-101.68
Queretaro|Mexico|Queretaro|20.59|-100.39
Ciudad Juarez|Mexico|Chihuahua|31.75|-106.48
Torreon|Mexico|Coahuila|25.54|-103.41
Merida|Mexico|Yucatan|20.97|-89.62
San Luis Potosi|Mexico|San Luis Potosi|22.15|-100.98
Aguascalientes|Mexico|Aguascalientes|21.88|-102.30
Mexicali|Mexico|Baja California|32.66|-115.47
Saltillo|Mexico|Coahuila|25.42|-100.99
Cuernavaca|Mexico|Morelos|18.92|-99.23
Culiacan|Mexico|Sinaloa|24.81|-107.39
Morelia|Mexico|Michoacan|19.77|-101.19
Chihuahua|Mexico|Chihuahua|28.64|-106.08
Veracruz|Mexico|Veracruz|19.19|-96.15
Toronto|Canada|Ontario|43.65|-79.38
Montreal|Canada|Quebec|45.50|-73.57
Vancouver|Canada|British Columbia|49.28|-123.12
Ottawa|Canada|Ontario|45.42|-75.70
Calgary|Canada|Alberta|51.05|-114.07
Edmonton|Canada|Alberta|53.55|-113.49
Quebec City|Canada|Quebec|46.81|-71.21
Winnipeg|Canada|Manitoba|49.90|-97.14
Hamilton|Canada|Ontario|43.26|-79.87
Honolulu|United States|Hawaii|21.31|-157.86
Buffalo|United States|New York|42.89|-78.88
Cancun|Mexico|Quintana Roo|21.16|-86.85
Hermosillo|Mexico|Sonora|29.10|-110.95
Acapulco|Mexico|Guerrero|16.86|-99.88
Oaxaca|Mexico|Oaxaca|17.07|-96.72
Halifax|Canada|Nova Scotia|44.65|-63.58
`;
