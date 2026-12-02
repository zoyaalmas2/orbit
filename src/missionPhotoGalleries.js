import sputnik1Image from './assets/space-history/sputnik-1.jpg';
import sputnikArchiveImage from './assets/space-history/sputnik-archive.jpg';
import sputnikKorolevImage from './assets/space-history/sputnik-korolev-archive.jpg';
import sputnikSmithsonianImage from './assets/space-history/sputnik-smithsonian.jpg';
import explorer1LaunchImage from './assets/space-history/explorer1-launch.jpg';
import explorer1ControlRoomImage from './assets/space-history/explorer1-control-room.jpg';
import echo1InflationImage from './assets/space-history/echo1-inflation.jpg';
import earlySubsatelliteImage from './assets/space-history/early-subsatellite-test.jpg';
import apolloLaunchImage from './assets/space-history/apollo-launch.jpg';
import apolloArmstrongPortrait from './assets/space-history/apollo-armstrong-portrait.jpg';
import apolloAldrinEva from './assets/space-history/apollo-aldrin-eva.jpg';
import apolloArmstrongLunarModule from './assets/space-history/apollo-armstrong-lunar-module.jpg';
import apolloMissionControl from './assets/space-history/apollo-mission-control.jpg';
import apolloCollinsTraining from './assets/space-history/apollo-collins-training.jpg';
import apolloSaturnAssembly from './assets/space-history/apollo-saturn-assembly.jpg';
import apolloLunarAscent from './assets/space-history/apollo-lunar-ascent.jpg';
import hubbleDeploymentImage from './assets/space-history/hubble-deployment.jpg';
import hubbleCheckoutImage from './assets/space-history/hubble-checkout.jpg';
import hubbleCrewPortrait from './assets/space-history/hubble-crew-portrait.jpg';
import hubbleLaunch from './assets/space-history/hubble-sts31-launch.jpg';
import hubbleAntennaDeployment from './assets/space-history/hubble-antenna-deployment.jpg';
import hubbleOrbitCheckout from './assets/space-history/hubble-orbit-checkout.jpg';
import hubbleShriverBolden from './assets/space-history/hubble-shriver-bolden.jpg';
import hubbleCrewTcdt from './assets/space-history/hubble-crew-tcdt.jpg';
import webbLaunchImage from './assets/space-history/webb-launch.jpg';
import webbSecondLaunchImage from './assets/space-history/webb-launch-second-angle.jpg';
import webbCleanroom from './assets/space-history/webb-cleanroom.jpg';
import webbMirrorHalfway from './assets/space-history/webb-mirror-halfway.jpg';
import webbMirrorsDelivered from './assets/space-history/webb-mirrors-delivered.jpg';
import webbJohnMather from './assets/space-history/webb-john-mather.jpg';
import webbSunshieldTest from './assets/space-history/webb-sunshield-test.jpg';
import webbFirstScienceImage from './assets/space-history/webb-first-science-image.webp';

const apolloMoonImage = `${import.meta.env.BASE_URL}images/apollo-moon.jpg`;

const nasaImages = {
  'sputnik-1': [
    { src: sputnik1Image, category: 'SPACECRAFT', alt: 'Sputnik 1 display model photographed by NASA at the Korolev Museum.', caption: 'Sputnik 1 model at the Korolev Museum', credit: 'NASA / Victor Zelentsov · JSC2012E224533', source: 'https://images.nasa.gov/details/jsc2012e224533' },
    { src: sputnikArchiveImage, category: 'SPACECRAFT', alt: 'Full-scale Sputnik 1 mock-up displayed at the 1975 Paris Air Show.', caption: 'Full-scale Sputnik 1 mock-up, Paris Air Show, 1975', credit: 'NASA · S76-22361', source: 'https://images.nasa.gov/details/S76-22361' },
    { src: sputnikKorolevImage, category: 'SPACECRAFT', alt: 'Sputnik 1 exhibit photographed at the Korolev Museum by NASA.', caption: 'Sputnik exhibit at the Korolev Museum', credit: 'NASA / JSC · JSC2012E242601', source: 'https://images.nasa.gov/details/jsc2012e242601' },
    { src: sputnikSmithsonianImage, category: 'SPACECRAFT', alt: 'A replica of Sputnik 1 at the Smithsonian National Air and Space Museum.', caption: 'Sputnik I replica at the Smithsonian', credit: 'Smithsonian Institution / NASA archive', source: 'https://www.nasa.gov/history/dawn-of-the-space-age/' },
    { src: explorer1LaunchImage, category: 'SPACE AGE CONTEXT', alt: 'Jupiter-C rocket launch for Explorer 1, the first successful U.S. satellite mission.', caption: 'Explorer 1 launch · U.S. response to Sputnik', credit: 'NASA · 0100075', source: 'https://images.nasa.gov/details/0100075' },
    { src: explorer1ControlRoomImage, category: 'SPACE AGE CONTEXT', alt: 'Launch control room activity during preparations for the Explorer 1 launch.', caption: 'Explorer 1 launch control preparations', credit: 'NASA · 5800245', source: 'https://www.nasa.gov/history/dawn-of-the-space-age/' },
    { src: echo1InflationImage, category: 'SPACE AGE CONTEXT', alt: 'Langley engineers inspect the Echo 1 satellite during inflation tests in 1958.', caption: 'Echo 1 satellite inflation tests', credit: 'NASA Langley · LRC-1958-B701_P-03598', source: 'https://images.nasa.gov/details/LRC-1958-B701_P-03598' },
    { src: earlySubsatelliteImage, category: 'SPACE AGE CONTEXT', alt: 'NASA Langley 30-inch experimental sub-satellite before a high-temperature test.', caption: 'Early satellite technology heat test', credit: 'NASA Langley · LRC-1957-B701_P-03113', source: 'https://images.nasa.gov/details/LRC-1957-B701_P-03113' }
  ],
  'apollo-11': [
    { src: apolloMoonImage, category: 'LUNAR SURFACE', alt: 'Apollo 11 U.S. flag on the lunar surface during the Moon landing mission.', caption: 'Apollo 11 on the lunar surface', credit: 'NASA / JSC · AS11-37-5545', source: 'https://images.nasa.gov/details/AS11-37-5545' },
    { src: apolloLaunchImage, category: 'LAUNCH', alt: 'The Apollo 11 Saturn V vehicle during rollout before launch.', caption: 'Saturn V rollout for Apollo 11', credit: 'NASA / Marshall Space Flight Center · 6975606', source: 'https://images.nasa.gov/details/6975606' },
    { src: apolloArmstrongPortrait, category: 'CREW · NEIL ARMSTRONG', alt: 'Official NASA portrait of Apollo 11 commander Neil Armstrong.', caption: 'Commander Neil Armstrong', credit: 'NASA / JSC · S69-31741', source: 'https://images.nasa.gov/details/S69-31741' },
    { src: apolloAldrinEva, category: 'CREW · BUZZ ALDRIN', alt: 'Buzz Aldrin walking on the Moon during Apollo 11 extravehicular activity.', caption: 'Buzz Aldrin during the lunar EVA', credit: 'NASA · AS11-40-5903', source: 'https://images.nasa.gov/details/as11-40-5903' },
    { src: apolloArmstrongLunarModule, category: 'CREW · NEIL ARMSTRONG', alt: 'Neil Armstrong working beside equipment on the Apollo 11 lunar module.', caption: 'Armstrong beside the lunar module', credit: 'NASA / JSC · AS11-40-5886', source: 'https://www.nasa.gov/missions/apollo/apollo-11/' },
    { src: apolloMissionControl, category: 'FLIGHT OPERATIONS', alt: 'Mission Control during the Apollo 11 lunar surface extravehicular activity.', caption: 'Mission Control during the lunar EVA', credit: 'NASA / JSC · S69-39593', source: 'https://images.nasa.gov/details/S69-39593' },
    { src: apolloCollinsTraining, category: 'CREW · MICHAEL COLLINS', alt: 'Apollo 11 astronaut Michael Collins at the Kennedy Space Center during preflight training.', caption: 'Command module pilot Michael Collins', credit: 'NASA / Kennedy Space Center · 6900552', source: 'https://images.nasa.gov/details/6900552' },
    { src: apolloSaturnAssembly, category: 'SPACECRAFT · SATURN V', alt: 'A Saturn V S-IVB stage being hoisted inside the Kennedy Space Center Vehicle Assembly Building.', caption: 'Saturn V S-IVB stage assembly', credit: 'NASA / Kennedy Space Center · 6974206', source: 'https://images.nasa.gov/details/6974206' },
    { src: apolloLunarAscent, category: 'SPACECRAFT · EAGLE', alt: 'Apollo 11 lunar module ascent stage approaching the command module after departing the Moon.', caption: 'Eagle returns to Columbia from the lunar surface', credit: 'NASA / JSC', source: 'https://www.nasa.gov/missions/apollo/apollo-11/' }
  ],
  'hubble-sts-31': [
    { src: hubbleDeploymentImage, category: 'SPACECRAFT · HUBBLE', alt: 'Hubble Space Telescope deployment from Space Shuttle Discovery.', caption: 'Hubble is released from Discovery', credit: 'NASA · 90PC1027', source: 'https://images.nasa.gov/details/90pc1027' },
    { src: hubbleCheckoutImage, category: 'SPACECRAFT · HUBBLE', alt: 'Hubble held by Discovery’s robotic arm during STS-31 pre-deployment checkout.', caption: 'Pre-deployment checkout aboard Discovery', credit: 'NASA / JSC · S31-10-017', source: 'https://images.nasa.gov/details/s31-10-017' },
    { src: hubbleCrewPortrait, category: 'CREW', alt: 'The five STS-31 astronauts posing together aboard Space Shuttle Discovery.', caption: 'STS-31 crew portrait in orbit', credit: 'NASA / JSC · S31-12-031', source: 'https://images.nasa.gov/details/S31-12-031' },
    { src: hubbleLaunch, category: 'LAUNCH · DISCOVERY', alt: 'Space Shuttle Discovery lifting off on STS-31 with Hubble aboard.', caption: 'Discovery launches on STS-31', credit: 'NASA / Kennedy Space Center · S90-44867', source: 'https://images.nasa.gov/details/S90-44867' },
    { src: hubbleAntennaDeployment, category: 'SPACECRAFT · HUBBLE', alt: 'Hubble high-gain antenna deploying before the telescope was released into orbit.', caption: 'Hubble high-gain antenna deployment', credit: 'NASA / JSC · S31-03-002', source: 'https://images.nasa.gov/details/s31-03-002' },
    { src: hubbleOrbitCheckout, category: 'SPACECRAFT · HUBBLE', alt: 'Hubble suspended above Discovery’s payload bay during pre-deployment checkout.', caption: 'Hubble above Discovery’s payload bay', credit: 'NASA / JSC · S31-71-095', source: 'https://images.nasa.gov/details/s31-71-095' },
    { src: hubbleShriverBolden, category: 'CREW · SHRIVER AND BOLDEN', alt: 'STS-31 commander Loren Shriver and pilot Charles Bolden at the shuttle before flight.', caption: 'Commander Loren Shriver and pilot Charles Bolden', credit: 'NASA / Kennedy Space Center · KSC-90PC-0468', source: 'https://images.nasa.gov/details/KSC-90PC-0468' },
    { src: hubbleCrewTcdt, category: 'CREW · SULLIVAN AND HAWLEY', alt: 'STS-31 astronauts preparing to board Discovery during the countdown demonstration test.', caption: 'STS-31 crew preparations at Launch Pad 39B', credit: 'NASA / Kennedy Space Center · KSC-90PC-0467', source: 'https://images.nasa.gov/details/KSC-90PC-0467' }
  ],
  'webb-launch': [
    { src: webbLaunchImage, category: 'LAUNCH · ARIANE 5', alt: 'Ariane 5 launches the James Webb Space Telescope from French Guiana.', caption: 'Webb launches aboard Ariane 5', credit: 'NASA / Bill Ingalls · NHQ202112250016', source: 'https://images.nasa.gov/details/NHQ202112250016' },
    { src: webbSecondLaunchImage, category: 'LAUNCH · ARIANE 5', alt: 'A second NASA view of Ariane 5 lifting off with the James Webb Space Telescope.', caption: 'A second view of the Webb launch', credit: 'NASA / Bill Ingalls · NHQ202112250011', source: 'https://images.nasa.gov/details/NHQ202112250011' },
    { src: webbCleanroom, category: 'SPACECRAFT · OBSERVATORY', alt: 'James Webb Space Telescope photographed face-on in the NASA Goddard clean room.', caption: 'Webb’s mirror and observatory in the clean room', credit: 'NASA / Goddard · GSFC_20171208_Archive_e000357', source: 'https://images.nasa.gov/details/GSFC_20171208_Archive_e000357' },
    { src: webbMirrorHalfway, category: 'SPACECRAFT · MIRROR', alt: 'NASA engineers install the ninth Webb flight mirror segment, halfway through assembly.', caption: 'Webb’s segmented mirror reaches halfway completion', credit: 'NASA / Goddard · GSFC_20171208_Archive_e000494', source: 'https://images.nasa.gov/details/GSFC_20171208_Archive_e000494' },
    { src: webbMirrorsDelivered, category: 'SPACECRAFT · MIRROR', alt: 'Webb flight mirror segments delivered to NASA for telescope assembly.', caption: 'Flight mirrors arrive at NASA Goddard', credit: 'NASA / Goddard · GSFC_20171208_Archive_e001653', source: 'https://images.nasa.gov/details/GSFC_20171208_Archive_e001653' },
    { src: webbJohnMather, category: 'MISSION TEAM', alt: 'Webb project scientist John Mather standing in front of the telescope mirror.', caption: 'Project scientist John Mather with Webb', credit: 'NASA / Goddard · GSFC_20171208_Archive_e000348', source: 'https://images.nasa.gov/details/GSFC_20171208_Archive_e000348' },
    { src: webbSunshieldTest, category: 'SPACECRAFT · SUNSHIELD', alt: 'The five-layer Webb sunshield opened for inspection during ground testing.', caption: 'Inspecting Webb’s five-layer sunshield', credit: 'NASA / Goddard · GSFC_20171208_Archive_e000644', source: 'https://images.nasa.gov/details/GSFC_20171208_Archive_e000644' },
    { src: webbFirstScienceImage, category: 'SCIENCE · FIRST LIGHT', alt: 'Webb’s first deep field image of galaxy cluster SMACS 0723, showing thousands of galaxies.', caption: 'Webb’s first deep field: SMACS 0723', credit: 'NASA / ESA / CSA / STScI', source: 'https://science.nasa.gov/mission/webb/science-overview/' }
  ]
};

export default nasaImages;
