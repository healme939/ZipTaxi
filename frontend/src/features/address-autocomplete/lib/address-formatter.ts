/**
 * Утилиты для форматирования адресов
 */

export function formatShortAddress(
  item: { title: string; city?: string; addr?: string; type: string },
  selectedCity: { title: string } | null
): string {
  let shortAddress = "";

  if (selectedCity) {
    shortAddress = selectedCity.title;
  } else if (item.city) {
    shortAddress = item.city;
  }

  // Добавляем улицу и дом из текущего адреса
  if (item.addr) {
    const addrParts = item.addr.split(",");
    let streetAndHouse = "";

    for (let i = 0; i < addrParts.length; i++) {
      const part = addrParts[i].trim();
      // Пропускаем город (первая часть) и регион
      if (
        i === 0 ||
        part.includes("область") ||
        part.includes("край") ||
        part.includes("республика")
      ) {
        continue;
      }
      // Добавляем улицу и дом
      if (part && !streetAndHouse) {
        streetAndHouse = part;
      } else if (part && streetAndHouse) {
        streetAndHouse += ", " + part;
      }
    }

    if (streetAndHouse) {
      shortAddress = shortAddress
        ? `${shortAddress}, ${streetAndHouse}`
        : streetAndHouse;
    }
  } else {
    shortAddress = shortAddress
      ? `${shortAddress}, ${item.title}`
      : item.title;
  }

  // Если все еще нет адреса, используем заголовок как fallback
  if (!shortAddress) {
    shortAddress = item.title;
  }

  return shortAddress;
}

