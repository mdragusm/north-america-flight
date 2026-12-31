// One city per line: Name|Country|latitude|longitude  (south and west are negative)
// Every city can be a guess, a start or a destination. In this order:
//   Top 50 in the United States by population (2025 estimate): 50
//   Also in the top 50 by land area (biggest first): 25
//   Top 20 in Mexico by population (2020 census): 20
//   Top 10 in Canada by population (2021 census): 10
// City limits, not metro areas. Rankings: Wikipedia, December 2026. "Columbus Georgia" is spelled out because names must be unique.
const CITY_DATA = `
New York|United States|40.71|-74.01
Los Angeles|United States|34.05|-118.24
Chicago|United States|41.88|-87.63
Houston|United States|29.76|-95.37
Phoenix|United States|33.45|-112.07
Philadelphia|United States|39.95|-75.17
San Antonio|United States|29.43|-98.49
San Diego|United States|32.72|-117.16
Dallas|United States|32.78|-96.80
Fort Worth|United States|32.76|-97.33
Jacksonville|United States|30.33|-81.66
Austin|United States|30.27|-97.74
San Jose|United States|37.34|-121.89
Charlotte|United States|35.23|-80.84
Columbus|United States|39.96|-83.00
Indianapolis|United States|39.77|-86.16
San Francisco|United States|37.77|-122.42
Seattle|United States|47.61|-122.33
Denver|United States|39.74|-104.99
Nashville|United States|36.16|-86.78
Oklahoma City|United States|35.47|-97.52
Washington|United States|38.91|-77.04
El Paso|United States|31.76|-106.49
Las Vegas|United States|36.17|-115.14
Boston|United States|42.36|-71.06
Detroit|United States|42.33|-83.05
Louisville|United States|38.26|-85.75
Portland|United States|45.52|-122.68
Memphis|United States|35.15|-90.05
Baltimore|United States|39.29|-76.62
Milwaukee|United States|43.05|-87.95
Albuquerque|United States|35.08|-106.65
Fresno|United States|36.75|-119.77
Tucson|United States|32.22|-110.97
Sacramento|United States|38.58|-121.49
Atlanta|United States|33.75|-84.39
Kansas City|United States|39.10|-94.58
Mesa|United States|33.42|-111.82
Raleigh|United States|35.78|-78.64
Colorado Springs|United States|38.86|-104.61
Miami|United States|25.76|-80.19
Omaha|United States|41.29|-95.94
Virginia Beach|United States|36.85|-75.98
Long Beach|United States|33.77|-118.20
Oakland|United States|37.80|-122.27
Minneapolis|United States|44.98|-93.27
Bakersfield|United States|35.37|-119.02
Tulsa|United States|36.13|-95.94
Tampa|United States|27.95|-82.46
Aurora|United States|39.71|-104.72
Sitka|United States|57.05|-135.33
Juneau|United States|58.30|-134.42
Wrangell|United States|56.38|-132.09
Anchorage|United States|61.22|-149.90
Tribune|United States|38.47|-101.75
Anaconda|United States|46.13|-112.93
Butte|United States|45.90|-112.66
Statenville|United States|30.70|-83.03
Suffolk|United States|36.74|-76.61
Buckeye|United States|33.37|-112.59
Chesapeake|United States|36.77|-76.29
Augusta|United States|33.47|-81.97
Lexington|United States|38.05|-84.50
Macon|United States|32.83|-83.65
Cusseta|United States|32.31|-84.78
Huntsville|United States|34.69|-86.56
Columbus Georgia|United States|32.49|-84.94
Boulder City|United States|35.98|-114.83
Valdez|United States|61.13|-146.35
Preston|United States|32.06|-84.54
California City|United States|35.13|-117.99
Goodyear|United States|33.44|-112.36
Scottsdale|United States|33.49|-111.93
Hibbing|United States|47.42|-92.94
Norman|United States|35.22|-97.44
Mexico City|Mexico|19.43|-99.13
Tijuana|Mexico|32.51|-117.04
Ecatepec|Mexico|19.61|-99.06
Leon|Mexico|21.12|-101.68
Puebla|Mexico|19.03|-98.18
Ciudad Juarez|Mexico|31.75|-106.48
Guadalajara|Mexico|20.66|-103.35
Monterrey|Mexico|25.69|-100.32
Nezahualcoyotl|Mexico|19.41|-99.02
Zapopan|Mexico|20.72|-103.40
Chihuahua|Mexico|28.64|-106.08
Merida|Mexico|20.97|-89.62
Naucalpan|Mexico|19.48|-99.24
Cancun|Mexico|21.16|-86.85
Saltillo|Mexico|25.42|-100.99
Aguascalientes|Mexico|21.88|-102.30
Hermosillo|Mexico|29.10|-110.95
Mexicali|Mexico|32.66|-115.47
San Luis Potosi|Mexico|22.15|-100.98
Culiacan|Mexico|24.81|-107.39
Toronto|Canada|43.65|-79.38
Montreal|Canada|45.50|-73.57
Calgary|Canada|51.05|-114.07
Ottawa|Canada|45.42|-75.70
Edmonton|Canada|53.55|-113.49
Winnipeg|Canada|49.90|-97.14
Mississauga|Canada|43.60|-79.65
Vancouver|Canada|49.28|-123.12
Brampton|Canada|43.69|-79.76
Hamilton|Canada|43.26|-79.87
`;
