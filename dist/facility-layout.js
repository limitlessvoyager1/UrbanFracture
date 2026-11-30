/* Each room has one unique, full-width plate and a 960x540 world plane. */
(function(root){
 'use strict';
 const floors=[
  {name:'Summit reception',hub:'lobby',rooms:['lobby','security']},
  {name:'Staff services',hub:'commons',rooms:['commons','cafeteria','quarters']},
  {name:'Pharmaceutical research',hub:'pharma-lift',rooms:['pharma-lift','drug-lab','vivarium']},
  {name:'Clinical and robotics',hub:'sterilization',rooms:['sterilization','quarantine','procedure','robotics']},
  {name:'Data operations',hub:'data-lift',rooms:['data-lift','servers']},
  {name:'Facility utilities',hub:'utility-lift',rooms:['utility-lift','power']}
 ];
 // Doors and consoles are foreground fixtures registered to these world coordinates.
 const room=(title,floor,doors=[],control=null,enemies=[])=>({title,floor,doors,control,enemies});
 const door=(to,x)=>({to,x,y:452});
 const rooms={
  lobby:room('Summit Entrance Lobby',0,[door('security',840),{...door('summit',103),label:'Mt. Valor summit'}]),
  security:room('Security Checkpoint and Offices',0,[door('lobby',112)],{x:679,action:'alarm'},['guard','thug']),
  commons:room('Staff Commons and Break Room',1,[door('cafeteria',115),door('quarters',844)]),
  cafeteria:room('Staff Cafeteria',1,[door('commons',112)],{x:672,action:'cafeteria'}),
  quarters:room('Residential Quarters',1,[door('commons',112)],{x:655,action:'quarters'}),
  'pharma-lift':room('Pharmaceutical Research Landing',2,[door('drug-lab',115),door('vivarium',844)]),
  'drug-lab':room('Drug Screening Laboratory',2,[door('pharma-lift',112)],{x:656,action:'research'},['ethan','knifeThug']),
  vivarium:room('Animal Holding and Observation',2,[door('pharma-lift',112)],{x:675,action:'vivarium'}),
  sterilization:room('Sterilization Airlock',3,[door('quarantine',115),door('procedure',844)],{x:664,action:'cycle'}),
  quarantine:room('Quarantine Ward',3,[door('sterilization',112)],{x:681,action:'quarantine'},['guard']),
  procedure:room('Orion’s Procedure Room',3,[door('sterilization',112),door('robotics',844)],{x:620,action:'orion'}),
  robotics:room('Robotics Assembly',3,[door('procedure',112)],{x:678,action:'robotics'},['enforcer','guard']),
  'data-lift':room('Data and Records Landing',4,[door('servers',844)]),
  servers:room('Server and Computer Control',4,[door('data-lift',112)],{x:666,action:'servers'},['knifeThug','guard']),
  'utility-lift':room('Utility Lift and Service Gallery',5,[door('power',844)]),
  power:room('Facility Power Room',5,[door('utility-lift',112)],{x:674,action:'power'},['enforcer','guard'])
 };
 const elevatorX=[544,632,474,473,476,500];
 for(const [n,{hub}] of floors.entries())rooms[hub].lift={x:elevatorX[n],y:452};
 const controlLabels={alarm:'Security alert switch',cycle:'Run sterilization cycle',power:'Power transfer',
  cafeteria:'Emergency food supply',quarters:'Staff roster',research:'Research records',vivarium:'Observation log',
  quarantine:'Quarantine records',orion:'Orion procedure log',robotics:'Assembly log',servers:'Server archive'};
 const access={quarantine:'airlock',procedure:'airlock'};
 for(const [key,r] of Object.entries(rooms)){
  r.id='valor-facility-'+key;
  r.art='assets/valor-facility/'+key+'.avif';
 }
 root.ValorFacilityLayout={floors,rooms,controlLabels,access};
})(globalThis);
