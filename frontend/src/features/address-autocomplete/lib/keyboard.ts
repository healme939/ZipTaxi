/**
 * Утилиты для работы с клавиатурой
 */

export function closeKeyboard(inputRef: React.RefObject<HTMLInputElement>) {
  console.log("📱 closeKeyboard вызвана");

  setTimeout(() => {
    console.log("📱 Выполняем закрытие клавиатуры...");

    if (inputRef.current) {
      console.log("📱 inputRef.current найден, вызываем blur()");
      inputRef.current.blur();

      // Дополнительно для мобильных устройств
      if (typeof window !== "undefined" && window.innerWidth < 1024) {
        console.log(
          "📱 Мобильное устройство обнаружено, применяем дополнительные методы"
        );

        const activeElement = document.activeElement as HTMLElement;
        if (activeElement && typeof activeElement.blur === "function") {
          console.log("📱 Снимаем фокус с активного элемента");
          activeElement.blur();
        }

        // Дополнительные методы для iOS Safari
        if (inputRef.current) {
          console.log("📱 Применяем readonly/disabled трюк для iOS");
          inputRef.current.setAttribute("readonly", "readonly");
          inputRef.current.setAttribute("disabled", "true");

          setTimeout(() => {
            if (inputRef.current) {
              console.log("📱 Убираем readonly/disabled атрибуты");
              inputRef.current.removeAttribute("readonly");
              inputRef.current.removeAttribute("disabled");
            }
          }, 100);
        }

        console.log("📱 Устанавливаем фокус на body");
        document.body.focus();
      }
    } else {
      console.log("📱 inputRef.current не найден");
    }
  }, 50);
}

