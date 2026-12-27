# python3 kaynak/arac/gosteriKapanis.py <temel.json> <kazanma.json> <kayip.json> : başlangıç ekranından geçen iki gösteriyi eski yoldan kurar
import json, sys
temel = json.load(open(sys.argv[1]))['girdi']; al = lambda k, v: float(next((x.split('=')[1] for x in sys.argv if x.startswith(k + '=')), v))
D = al('D', .75)                       # eski yolun kayması: oyna tıklaması
oyna = [{'t': .35, 'fare': [.27, .58]}, {'t': .62, 'fare': [.15, .70]}, {'t': .95, 'basili': True}, {'t': 1.05, 'basili': False}]
yol = [dict(x, t=round(x['t'] + D, 2)) for x in temel if 'fare' in x and x['t'] >= .55]
tik = lambda t, x, y: [{'t': round(t - .55, 2), 'fare': [round((x + .5) / 2, 3), round(y - .06, 3)]}, {'t': round(t - .3, 2), 'fare': [x, y]}, {'t': round(t, 2), 'basili': True}, {'t': round(t + .1, 2), 'basili': False}]
# kazanma: Ay yutulur, ekran okunur, "Yeniden oyna": şehir geri dizilir, bardak masaya konur
K = al('K', 50.0); G = oyna + [x for x in yol if x['t'] < K - 1.2] + tik(K, .5, al('KY', .824))
json.dump({'sure': 60, 'girdi': G}, open(sys.argv[2], 'w'))
# kayıp: doğumdan sonra köprüye gitmez, kıyıda bina yer; öteki gelir ve yutar. "Zamanı geri sar": aynı ana döner, bu kez eski yol sürer
A, L, R, O = al('A', 26.3), al('L', 46.0), al('R', 48.6), al('O', 24.4)
gez = []; t = A; i = 0; N = [[.16, .62], [.10, .80], [.30, .93], [.72, .93], [.90, .78], [.80, .60], [.30, .93]]
while t < L - 3.5: gez.append({'t': round(t, 2), 'fare': N[i % len(N)]}); t += 1.1; i += 1
P = oyna + [x for x in yol if x['t'] < A] + gez + tik(L, al('LX', .44), al('LY', .889)) + [dict(x, t=round(x['t'] - O + R, 2)) for x in yol if x['t'] >= O and x['t'] - O + R < 59.9]
P.sort(key=lambda x: x['t']); json.dump({'sure': 60, 'girdi': P}, open(sys.argv[3], 'w')); print(len(G), len(P), 'girdi')
