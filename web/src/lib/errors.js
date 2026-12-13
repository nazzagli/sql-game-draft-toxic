/**
 * SQLite hata mesajını yeni başlayanın anlayacağı Türkçe bir açıklamaya çevirir.
 * Dönen değer: { title, help } (ikisi de düz metin, `code` parçaları ayrı işaretlenir).
 */
export function explainError(message, examples) {
  let m
  if ((m = message.match(/no such table: (\S+)/)))
    return { title: [`${m[1]}`, ' adında bir tablo yok.'], help: `Soldaki tablo listesindeki adları kullan. Türkçe karakter yok: ${examples.tables}.` }
  if ((m = message.match(/no such column: (\S+)/)))
    return { title: [`${m[1]}`, ' adında bir sütun yok.'], help: `Bir metni arıyorsan tırnak içine almayı unutmuş olabilirsin: ${examples.where}. Ya da sütunun adı farklı, tabloya tıklayıp bak.` }
  if ((m = message.match(/ambiguous column name: (\S+)/)))
    return { title: [`${m[1]}`, ' sütunu birden fazla tabloda var.'], help: `Önüne hangi tablodan geldiğini yaz: ${examples.alias}.` }
  if (/misuse of aggregate/.test(message))
    return { title: ['COUNT', ' gibi bir fonksiyon WHERE içinde kullanılamaz.'], help: 'Grupları süzmek için WHERE yerine GROUP BY\'dan sonra HAVING kullan.' }
  if ((m = message.match(/near "(.*)": syntax error/)))
    return { title: [`${m[1]}`, ' civarında yazım hatası var.'], help: 'Virgülleri, parantezleri ve tırnakları kontrol et. Sıra şöyle: SELECT → FROM → JOIN → WHERE → GROUP BY → HAVING → ORDER BY.' }
  if (/incomplete input/.test(message))
    return { title: ['', 'Sorgu yarım kalmış.'], help: 'Kapanmamış bir tırnak ya da parantez olabilir.' }
  return { title: ['', 'Sorgu çalışmadı.'], help: 'Aşağıdaki hata mesajına bak.' }
}
