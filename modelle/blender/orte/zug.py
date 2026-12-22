# Speisewagen: was es nur hier gibt. Masse wie in src/spiel/orte/zug/dinge.js.
import math

from formen import Wechsel, Grob
from sammlung import Sammlung
from zier import ente, schild

SAMMLUNG = S = Sammlung('zug')


@S.modell(kachel=352, aus=0.005)
def kanne(b):
    """Die Kaffeekanne: Stahl mit Messing, Ausguss nach −x (Mündung bei (−0.135, 0.2)), Griff nach +x."""
    b.mit('stahl', rau=0.15, alt=0.3)
    b.dreh([Grob(2), (0, 0), Wechsel(wichtig=0.25), (0.062, 0, 's'), Grob(1), Wechsel('messing', rau=0.18, wichtig=0.8), (0.0785, 0.003, 'g'), (0.0805, 0.0165, 'g'), (0.0775, 0.02, 's'), Wechsel('stahl', rau=0.15, alt=0.3), (0.0845, 0.046, 'g'), (0.0855, 0.078, 'g'), (0.0745, 0.133, 'g'), (0.0575, 0.177, 'g'), (0.0545, 0.1835, 's'),
            Wechsel('messing', rau=0.18), (0.0605, 0.185, 'g'), (0.0615, 0.196, 'g'), (0.0545, 0.1985, 's'), Wechsel('stahl', rau=0.15, alt=0.2), (0.0435, 0.2065, 'g'), Grob(2), (0, 0.2125)], 20)
    b.mit('holz', farbe=0x3a2418, maser='y', rau=0.25)
    b.dreh([(0.0065, 0.212, 's'), (0.0085, 0.2165, 'g'), (0.0165, 0.2245, 'g'), (0.0145, 0.2355, 'g'), (0, 0.2395)], 10, wichtig=0.8)
    b.mit('stahl', rau=0.15, alt=0.3)
    b.rohr([(-0.066, 0.058, 0), (-0.095, 0.082, 0), (-0.109, 0.125, 0), (-0.12, 0.172, 0), (-0.136, 0.2, 0)], [0.0245, 0.0195, 0.0145, 0.0112, 0.0105], 9, zu='keins', breit=0.85)
    b.mit('farbe', farbe=0x120c0a, rau=0.8)
    with b.lage():
        b.schieb(-0.1348, 0.198, 0).drehZ(0.52)
        b.dreh([(0.0102, 0, 's'), (0, 0)], 9, wichtig=0.3)
    b.mit('holz', farbe=0x3a2418, maser='y', rau=0.27)
    b.rohr([(0.0715, 0.17, 0), (0.1035, 0.1795, 0), (0.1295, 0.1645, 0), (0.138, 0.127, 0), (0.1245, 0.0825, 0), (0.0815, 0.052, 0)], [0.0088, 0.0098, 0.0112, 0.0118, 0.0105, 0.0088], 8, zu='keins', breit=1.3)
    b.mit('messing', rau=0.18)
    b.rohr([(0.07, 0.17, 0), (0.0845, 0.1755, 0)], 0.0112, 24, nur='hoch', zu='keins', breit=1.25)
    b.rohr([(0.0805, 0.0515, 0), (0.0935, 0.059, 0)], 0.0108, 24, nur='hoch', zu='keins', breit=1.25)
    with b.lage():
        b.schieb(0, 0.082, 0.0838).drehX(-0.09)
        ente(b, True, breit=0.058, dick=0.014, rund=0.0838)
    with b.lage():
        b.drehY(math.pi).schieb(0, 0.082, 0.0838).drehX(-0.09)
        ente(b, True, breit=0.058, dick=0.014, rund=0.0838)


@S.modell(kachel=224, aus=0.004)
def waermeplatte(b):
    """Die Wärmeplatte: Die Kanne steht bei y = 0.03. Das rote Lämpchen sitzt bei (0.09, 0.012, 0.1) und gehört zum Code."""
    b.mit('lack', abrieb=0.3)
    b.dreh([Grob(2), (0, 0), Wechsel(wichtig=0.2), (0.12, 0, 's'), Grob(1), Wechsel(wichtig=0.9), (0.1275, 0.004, 'g'), (0.1265, 0.0205, 'g'), (0.1195, 0.0272, 's'), Wechsel('messing', rau=0.18), (0.1175, 0.0305, 'g'), (0.1085, 0.0312, 's'), Wechsel('gusseisen', rau=0.42, blank=0.5), (0.1055, 0.0295, 's'), Grob(2), (0, 0.0295)], 28)
    b.mit('stahl', strich='rund', rau=0.35, alt=0.7, farbe=0x8a837c)
    for r in (0.035, 0.06, 0.085):
        b.dreh([(r + 0.0032, 0.0291, 's'), (r + 0.0026, 0.03, 'g'), (r - 0.0026, 0.03, 'g'), (r - 0.0032, 0.0291, 's')], 96, nur='hoch')
    with b.lage():
        b.schieb(0, 0.0138, 0.1262)
        schild(b, 0.062, 0.0165, 'MUNCLER', tief=0.0014, dick=0.0006)


@S.modell(kachel=256, aus=0.004)
def tortenstaender(b):
    """Der Tortenständer: Messingfuss und Porzellanplatte. Die Torte steht bei y = 0.075."""
    b.mit('messing', rau=0.18)
    b.dreh([Grob(2), (0, 0), Wechsel(wichtig=0.2), (0.088, 0, 's'), Grob(1), Wechsel(wichtig=0.9), (0.0945, 0.004, 'g'), (0.0885, 0.011, 'g'), (0.045, 0.0185, 'g'), (0.0245, 0.031, 'g'), (0.0285, 0.0385, 'g'), (0.0205, 0.0455, 'g'), (0.062, 0.0615, 's')], 16)
    b.mit('porzellan')
    b.dreh([(0.055, 0.0605, 'g'), Wechsel(wichtig=0.35), (0.165, 0.0635, 'g'), Wechsel('messing', rau=0.18, alt=0, art='wand'), (0.1795, 0.0715, 'g'), (0.1755, 0.0755, 'g'), Wechsel('porzellan', wichtig=1), (0.1625, 0.0722, 'g'), (0.152, 0.071, 'n'), Grob(2), (0, 0.071)], 28, art='flach')


@S.modell(kachel=128, aus=0.003, offen=0.3)
def glockenknauf(b):
    """Messingknauf und Fussring der Glasglocke. Das Glas gehört zum Code (Halbmesser 0.168, 0.1445 hoch)."""
    b.mit('messing', rau=0.17)
    with b.bei(0, 0.1425, 0):
        b.dreh([(0.0215, 0, 's'), (0.0225, 0.0025, 'g'), (0.0125, 0.0075, 'g'), (0.0085, 0.0125, 'g'), (0.0165, 0.0205, 'g'), (0.0185, 0.0285, 'g'), (0.0125, 0.0365, 'g'), (0, 0.0395)], 10)
    b.dreh([(0.1725, 0, 's'), (0.1735, 0.0045, 'g'), (0.1665, 0.0085, 's'), (0.1655, 0, 's')], 32, wichtig=0.7)
