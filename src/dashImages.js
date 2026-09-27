// =====================================================================
// DASHBOARD IMAGES & ICONS  (frontend-only — swap for your own later)
// ---------------------------------------------------------------------
// Photos : Pexels CDN (free, hotlink-friendly, no API key).
// Icons  : Microsoft Fluent Emoji 3D via jsDelivr CDN (real 3D icons).
// To use your own professional photos later, just replace the URLs
// below — no other file needs to change.
// =====================================================================

const FLUENT = 'https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets'
const px = (id) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=800`

// 3D service icons (used in the featured cards + the services grid)
export const serviceIcons = {
  cleaning: `${FLUENT}/Broom/3D/broom_3d.png`,
  electrician: `${FLUENT}/Light%20bulb/3D/light_bulb_3d.png`,
  plumber: `${FLUENT}/Droplet/3D/droplet_3d.png`,
  carpenter: `${FLUENT}/Hammer/3D/hammer_3d.png`,
  ac: `${FLUENT}/Snowflake/3D/snowflake_3d.png`,
  painter: `${FLUENT}/Artist%20palette/3D/artist_palette_3d.png`,
  pest: `${FLUENT}/Lady%20beetle/3D/lady_beetle_3d.png`,
  appliance: `${FLUENT}/Electric%20plug/3D/electric_plug_3d.png`,
  gardening: `${FLUENT}/Potted%20plant/3D/potted_plant_3d.png`,
  salon: `${FLUENT}/Scissors/3D/scissors_3d.png`,
  carwash: `${FLUENT}/Automobile/3D/automobile_3d.png`,
  more: `${FLUENT}/Toolbox/3D/toolbox_3d.png`,
}

export const dashImages = {
  banner: px(29012619), // bright, modern living room
  featured: {
    cleaning: px(6196685), // uniformed cleaning crew arriving at a home
    ac: px(38788452), // wall-mounted indoor air conditioner
    electrician: px(34054464), // electrician testing an electrical panel
    plumber: px(32588548), // plumber repairing a pipe with a wrench
  },
  popular: {
    cleaning: px(6195949), // vacuuming a living-room floor
    ac: px(5463580), // technician servicing an AC unit
    electrician: px(5691588), // electrician working on plugs/sockets
    plumber: px(8486978), // handyworker holding a plumber's wrench
  },
}
