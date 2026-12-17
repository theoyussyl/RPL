// Pesan error di bawah kolom isian
export default function Err({ msg }) {
  return msg ? <span className="block text-xs text-red-500 mt-0.5" role="alert">{msg}</span> : null;
}
