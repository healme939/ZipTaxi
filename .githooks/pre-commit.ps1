# Предупреждение, если менялись ключевые области, а доки/инвентарь не обновили
$changed = git diff --cached --name-only
$needsDocs = $false

foreach ($p in $changed) {
  if ($p -match '(^|/)(api/|store/|types/|models/)' -or
      $p -match '^backend/src/' -or
      $p -match '^frontend/(app|components|store|types)/') {
    $needsDocs = $true
    break
  }
}

if ($needsDocs) {
  Write-Host "⚠️  Изменён код. Проверьте синхронизацию:" -ForegroundColor Yellow
  Write-Host "   - соответствующие inventory.json" -ForegroundColor Yellow
  Write-Host "   - docs/ai/CONTEXT.md и DECISIONS.md" -ForegroundColor Yellow
  Write-Host "Подсказка: в Cursor запустите сниппет 'resync'." -ForegroundColor Yellow
  # Если хотите ЖЁСТКО блокировать коммит — раскомментируйте следующую строку:
  # exit 1
}

exit 0