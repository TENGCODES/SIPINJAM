const inventoryIllustrations: Record<string, number> = {
  'EL-PRJ-012': require('../assets/inventory/projector.svg'),
  'EL-LAP-001': require('../assets/inventory/laptop.svg'),
  'EL-CAM-004': require('../assets/inventory/camera.svg'),
  'EL-MIC-007': require('../assets/inventory/microphone.svg'),
  'EL-SPK-003': require('../assets/inventory/speaker.svg'),
  'EL-REC-002': require('../assets/inventory/recorder.svg'),
  'PKT-WHT-001': require('../assets/inventory/whiteboard.svg'),
  'PKT-CHA-020': require('../assets/inventory/chair.svg'),
  'PKT-TAB-010': require('../assets/inventory/table.svg'),
  'PKT-TRI-006': require('../assets/inventory/projector-stand.svg'),
  'ACA-TNT-001': require('../assets/inventory/tent.svg'),
  'ACA-SND-002': require('../assets/inventory/sound-system.svg'),
  'ACA-CAB-003': require('../assets/inventory/extension-cable.svg'),
  'LAB-MIC-001': require('../assets/inventory/microscope.svg'),
  'LAB-OSC-002': require('../assets/inventory/oscilloscope.svg'),
  'LAB-MUL-003': require('../assets/inventory/multimeter.svg'),
};

const defaultIllustration: number = require('../assets/inventory/inventory.svg');

export function getItemIllustration(code: string) {
  return inventoryIllustrations[code.trim().toUpperCase()] ?? defaultIllustration;
}
