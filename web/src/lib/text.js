/** Türkçe karakterleri sadeleştirip küçük harfe çevirir: "Çatal  " → "catal". */
export function norm(value) {
  return value
    .toLocaleLowerCase('tr')
    .replace(/ç/g, 'c').replace(/ı/g, 'i').replace(/ş/g, 's')
    .replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o')
    .replace(/\s+/g, ' ')
    .trim()
}
