export type QualityDecision = "U" | "UD";

export type FrKk001FormData = {
  general_info: {
    material_code: string;
    material_name: string;
    arrival_date: string;
    control_date: string;
    delivery_note_no: string;
    lot_no: string;
    quantity_received: string;
    quantity_sample: string;
    storage_area: string;
    supplier: string;
  };
  packaging_types: {
    cap: boolean;
    aluminum_tube: boolean;
    tin_tube: boolean;
    valve: boolean;
    actuator: boolean;
    box: boolean;
    bamboo_stick: boolean;
    vacuum_set: boolean;
    glass_bottle: boolean;
    plastic_bottle: boolean;
    label: boolean;
    set_carton: boolean;
    other: string;
  };
  quality_criteria: {
    color: QualityDecision;
    printing: QualityDecision;
    barcode_lot: QualityDecision;
    surface: QualityDecision;
    cleaning: QualityDecision;
    durability: QualityDecision;
    certificate: QualityDecision;
    labeling: QualityDecision;
    dimensions: QualityDecision;
  };
  extra_controls: {
    cap_valve_actuator: {
      thread_structure: QualityDecision;
      open_close: QualityDecision;
      spray_performance: QualityDecision;
      gasket_structure: QualityDecision;
      sealing: QualityDecision;
    };
    label: {
      print_shift: QualityDecision;
      color_match: QualityDecision;
      cutting: QualityDecision;
      adhesive_performance: QualityDecision;
      revision_correct: QualityDecision;
    };
  };
};

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasString(obj: Record<string, unknown>, key: string): boolean {
  return typeof obj[key] === "string";
}

function hasBoolean(obj: Record<string, unknown>, key: string): boolean {
  return typeof obj[key] === "boolean";
}

function isQualityDecision(value: unknown): value is QualityDecision {
  return value === "U" || value === "UD";
}

function validateQualityGroup(obj: Record<string, unknown>, keys: string[]): boolean {
  return keys.every((k) => isQualityDecision(obj[k]));
}

export function isFrKk001FormData(value: unknown): value is FrKk001FormData {
  if (!isObject(value)) return false;

  const generalInfo = value["general_info"];
  const packagingTypes = value["packaging_types"];
  const qualityCriteria = value["quality_criteria"];
  const extraControls = value["extra_controls"];
  if (!isObject(generalInfo) || !isObject(packagingTypes) || !isObject(qualityCriteria) || !isObject(extraControls)) {
    return false;
  }

  const generalInfoKeys = [
    "material_code",
    "material_name",
    "arrival_date",
    "control_date",
    "delivery_note_no",
    "lot_no",
    "quantity_received",
    "quantity_sample",
    "storage_area",
    "supplier"
  ];
  if (!generalInfoKeys.every((k) => hasString(generalInfo, k))) return false;

  const packagingBoolKeys = [
    "cap",
    "aluminum_tube",
    "tin_tube",
    "valve",
    "actuator",
    "box",
    "bamboo_stick",
    "vacuum_set",
    "glass_bottle",
    "plastic_bottle",
    "label",
    "set_carton"
  ];
  if (!packagingBoolKeys.every((k) => hasBoolean(packagingTypes, k))) return false;
  if (!hasString(packagingTypes, "other")) return false;

  const qualityKeys = [
    "color",
    "printing",
    "barcode_lot",
    "surface",
    "cleaning",
    "durability",
    "certificate",
    "labeling",
    "dimensions"
  ];
  if (!validateQualityGroup(qualityCriteria, qualityKeys)) return false;

  const capValveActuator = extraControls["cap_valve_actuator"];
  const label = extraControls["label"];
  if (!isObject(capValveActuator) || !isObject(label)) return false;

  const cvaKeys = ["thread_structure", "open_close", "spray_performance", "gasket_structure", "sealing"];
  if (!validateQualityGroup(capValveActuator, cvaKeys)) return false;

  const labelKeys = ["print_shift", "color_match", "cutting", "adhesive_performance", "revision_correct"];
  if (!validateQualityGroup(label, labelKeys)) return false;

  return true;
}

