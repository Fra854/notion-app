export function title(name, value) {
  return { [name]: { title: [{ text: { content: value || '' } }] } };
}

export function richText(name, value) {
  return { [name]: { rich_text: [{ text: { content: value || '' } }] } };
}

export function checkbox(name, value) {
  return { [name]: { checkbox: !!value } };
}

export function select(name, value) {
  return { [name]: value ? { select: { name: value } } : { select: null } };
}

export function status(name, value) {
  return { [name]: value ? { status: { name: value } } : { status: null } };
}

export function date(name, isoDate) {
  return { [name]: isoDate ? { date: { start: isoDate } } : { date: null } };
}

export function relation(name, pageIds) {
  return { [name]: { relation: (pageIds || []).map((id) => ({ id })) } };
}

export function number(name, value) {
  return { [name]: { number: value === '' || value == null ? null : Number(value) } };
}

export function multiSelect(name, values) {
  return { [name]: { multi_select: (values || []).map((v) => ({ name: v })) } };
}

export function getTitle(props, name) {
  return props?.[name]?.title?.map((t) => t.plain_text).join('') || '';
}

export function getRichText(props, name) {
  return props?.[name]?.rich_text?.map((t) => t.plain_text).join('') || '';
}

export function getCheckbox(props, name) {
  return !!props?.[name]?.checkbox;
}

export function getSelect(props, name) {
  return props?.[name]?.select?.name || null;
}

export function getStatus(props, name) {
  return props?.[name]?.status?.name || null;
}

export function getDate(props, name) {
  return props?.[name]?.date?.start || null;
}

export function getRelationIds(props, name) {
  return (props?.[name]?.relation || []).map((r) => r.id);
}

export function getNumber(props, name) {
  return props?.[name]?.number ?? null;
}

export function getFormula(props, name) {
  const f = props?.[name]?.formula;
  if (!f) return null;
  if (f.type === 'number') return f.number;
  if (f.type === 'string') return f.string;
  if (f.type === 'boolean') return f.boolean;
  return null;
}

export function getRollup(props, name) {
  const r = props?.[name]?.rollup;
  if (!r) return null;
  if (r.type === 'number') return r.number;
  return r;
}

export function getMultiSelect(props, name) {
  return (props?.[name]?.multi_select || []).map((o) => o.name);
}
