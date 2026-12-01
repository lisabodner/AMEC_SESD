#!/usr/bin/env python3
"""Fügt in loesungen.html bei jeder Aufgabe einen Block 'Hintergrundwissen' + 'Vorgehen Schritt für Schritt' ein (idempotent)."""
import pathlib, re
P = pathlib.Path(__file__).resolve().parent / 'loesungen.html'
s = P.read_text()

RK_STEPS = r'''<li><b>Regelgröße \(x\) finden:</b> Frage dich „Was soll konstant gehalten werden und wird <i>gemessen</i>?“ – das ist der Istwert.</li>
<li><b>Führungsgröße \(w\):</b> der gewünschte Wert dieser Größe (Sollwert, meist eine Zahl in der Angabe).</li>
<li><b>Messglied:</b> Womit wird \(x\) gemessen? Es sitzt in der Rückführung von \(x\) zurück zum Summenpunkt.</li>
<li><b>Regler:</b> Wer vergleicht Soll- und Istwert und „entscheidet“? Vor ihm liegt der Summenpunkt ○ mit „−“ beim zurückgeführten \(x\); dazwischen läuft \(e = w - x\).</li>
<li><b>Stellglied und Stellgröße \(y\):</b> Womit wird tatsächlich eingegriffen (Ventil, Heizstab, Kühlgerät, Muskel …)? Das Signal vom Regler zum Stellglied ist \(y\) (wie im Skript S. 2).</li>
<li><b>Regelstrecke:</b> Das Ding, in dem sich \(x\) befindet und das vom Stellglied beeinflusst wird.</li>
<li><b>Störgrößen \(z\):</b> Alles, was \(x\) ungewollt verändert – Pfeil von oben in die Regelstrecke. Mehrere Störungen nennen.</li>
<li><b>Symbole prüfen:</b> Pfeile für Größen, Kästchen für Glieder, Verzweigungspunkt ● bei \(x\), Summenpunkt ○ mit „−“.</li>
<li><b>Begründen:</b> Die drei Schritte <i>Messen – Vergleichen – Stellen</i> und den <i>geschlossenen Wirkungsablauf</i> (x wirkt über den Kreis auf sich selbst zurück) am konkreten Beispiel ausformulieren.</li>'''
RK_BG = r'''Eine <b>Regelung</b> misst die Regelgröße fortlaufend, vergleicht sie mit dem Sollwert und passt die Stellgröße an, um die Abweichung zu verkleinern (DIN IEC 60050-351). Kennzeichen ist der <b>geschlossene Wirkungsablauf</b> = negative Rückkopplung. Eine <b>Steuerung</b> hat keine Rückführung von \(x\) und reagiert daher nicht auf Störungen. Eine <b>Störgrößenaufschaltung</b> misst eine Störung direkt und lässt den Regler schon reagieren, bevor sich \(x\) ändert – sie ist eine Ergänzung, aber für sich allein keine Regelung.'''
RUECK_STEPS = r'''<li>Die Größe benennen, um die es geht (z. B. Temperatur, Lautstärke, Wasserstand).</li>
<li>Die Wirkungskette Schritt für Schritt verfolgen: „Wenn diese Größe steigt, dann …, dann …“.</li>
<li>Prüfen, ob die Kette <b>wieder bei derselben Größe ankommt</b>. Nur dann liegt eine Rückkopplung vor; sonst ist es eine bloße Wirkungskette.</li>
<li>Richtung bestimmen: Führt der Anstieg am Ende zu einem <i>weiteren</i> Anstieg → positiv (verstärkend). Bremst er sich selbst → negativ (abschwächend).</li>
<li>Für die „andere Rückkopplungsart“ ein Beispiel mit umgekehrter Richtung nennen und ebenso kurz begründen.</li>'''
RUECK_BG = r'''<b>Negative Rückkopplung:</b> Der Ausgang wird so zurückgeführt, dass er Änderungen reduziert (stabilisierend, jede Regelung). <b>Positive Rückkopplung:</b> Der Ausgang wirkt verstärkend auf sich selbst (aufschaukelnd, z. B. Zinseszins, Lawine). Entscheidend ist immer: <i>Welche Größe wirkt auf sich selbst zurück?</i>'''
GG_CHECK = r'''<li><b>Typ erkennen</b> mit der Checkliste: Ausgang springt sofort mit → P-Glied. Ausgang wird zur Rampe (Steigung hängt vom Eingang ab) → I-Glied. Ausgang folgt verzögert mit „Knick“ (Anfangssteigung ≠ 0), ohne Überschwingen → PT1. S-Form (Anfangssteigung 0) oder Überschwingen → PT2. Form unverändert, nur später → Totzeitglied.</li>'''

H = {}
H['a26'] = (r'''<b>DGL 1. Ordnung:</b> Die <i>homogene</i> DGL erhält man, indem man alle Terme streicht, die nicht \(T\) oder seine Ableitung enthalten (die „Störfunktion“). Ihre Lösung findet man mit Trennung der Variablen; sie ist immer eine e-Funktion \(C\,e^{-at}\). Für \(t\to\infty\) wird ein stabiler Vorgang <i>stationär</i>: \(\frac{dT}{dt} = 0\) – daraus folgt die Asymptote.
<b>Kostentheorie:</b> Gewinn = Erlös − Kosten; Nullstellen von \(G\) = Schnittpunkte von \(E\) und \(K\) (Gewinngrenzen); Extremstellen über \(G'(x) = 0\).
<b>Änderungsmaße:</b> mittlere Änderungsrate = Differenzenquotient \(\frac{\Delta y}{\Delta x}\).''',
r'''<li><b>a1:</b> Klammer auflösen: \(\frac{dT}{dt} = ab - aT\). Der Term \(ab\) enthält kein \(T\) → streichen → \(\frac{dT}{dt} = -aT\).</li>
<li><b>a2:</b> Homogene DGL lösen: \(\frac{dT}{T} = -a\,dt \Rightarrow \ln|T| = -at + c \Rightarrow T_h = C e^{-at}\). Die gegebene Lösung hat im Exponenten \(-\frac{t}{10}\). Exponenten vergleichen: \(-a t = -\frac{1}{10}t \Rightarrow a = 0{,}1\).</li>
<li><b>a3:</b> \(T(0)\) = Funktionswert bei \(t = 0\) im Graphen ablesen (15). Für \(b\): stationären Zustand einsetzen, \(0 = a(b - T) \Rightarrow T = b\); der Graph nähert sich 20.</li>
<li><b>b1:</b> Für mehrere \(x\)-Werte \(E(x) - K(x)\) aus dem Raster ablesen und eintragen; besonders: Nullstellen dort, wo sich \(E\) und \(K\) schneiden, \(G(0) = E(0) - K(0) = -d\) (Fixkosten), Maximum in der Mitte der Nullstellen. Punkte zu einer Parabel nach unten verbinden.</li>
<li><b>b2:</b> \(G = E - K\) mit den Formeln einsetzen, nach Potenzen von \(x\) ordnen und mit \(ax^2 + bx + c\) vergleichen (Koeffizientenvergleich).</li>
<li><b>b3:</b> Scheitel = Extremstelle: \(G'(x)\) bilden, null setzen, nach \(x\) auflösen.</li>
<li><b>c1:</b> Werte zu den Jahren ablesen, für beide Zeiträume den Differenzenquotienten bilden und vergleichen. Achtung: Die Steilheit im Diagramm täuscht, wenn die Zeitachse ungleichmäßig ist.</li>''')
H['a27'] = (r'''Ein <b>P-Glied</b> liegt vor, wenn der Ausgang zu jedem Zeitpunkt proportional zum Eingang ist, ohne Verzögerung. Beim Generator entsteht die Spannung durch Induktion, \(U \sim \frac{d\Phi}{dt}\), und die Flussänderung ist proportional zur Drehzahl → \(U \sim n\). Der Parameter ist \(K_P = \frac{x_a}{x_e}\) mit der Einheit \(\frac{[x_a]}{[x_e]}\).''',
r'''<li><b>Typ bestimmen:</b> Frag dich, ob der Ausgang verzögert, aufsummiert oder verschoben wird. Beim Generator nicht → P-Glied.</li>
<li><b>Wertepaar finden:</b> Das Typenschild liefert ein zusammengehöriges Paar (Eingang 1500 1/s ↔ Ausgang 150 V).</li>
<li><b>\(K_P\) berechnen:</b> Ausgang durch Eingang.</li>
<li><b>Einheit:</b> Einheit von \(x_a\) durch Einheit von \(x_e\): \(\frac{\mathrm V}{1/\mathrm s} = \mathrm{V\,s}\).</li>
<li><b>Blockschaltbild:</b> Kästchen mit P-Symbol (Sprung), Pfeile mit \(x_e\) und \(x_a\), Parameter darunter.</li>''')
H['a28'] = (r'''Sprungantwort des PT1-Glieds: \(x_a(t) = K_P\,\hat x_e\,(1 - e^{-t/T})\). Die <b>Anfangssteigung</b> ist die Ableitung bei \(t = 0\). Geometrisch: Die Tangente in \(t = 0\) erreicht den Endwert \(K_P\hat x_e\) genau nach der Zeit \(T\) – also Steigung = Endwert / \(T\). Das ist eine der zwei Bedeutungen von \(T\) (Aufgabe 19).''',
r'''<li>Sprungantwort aufschreiben.</li>
<li>Ableiten (Kettenregel: \((e^{-t/T})' = -\frac1T e^{-t/T}\)): \(\dot x_a(t) = \frac{K_P\hat x_e}{T} e^{-t/T}\).</li>
<li>\(t = 0\) einsetzen: \(e^0 = 1\), also Anfangssteigung \(\frac{K_P\hat x_e}{T}\).</li>
<li>Für beide Glieder gleichsetzen. Da der Sprung gleich groß ist, kürzt sich \(\hat x_e\) weg.</li>
<li>Nach der Unbekannten umformen und einsetzen. Plausibilitätscheck: kleineres \(T\) braucht kleineres \(K_P\), damit die Steigung gleich bleibt.</li>''')
H['a29'] = (r'''„Schon sehr lange angelegt“ heißt <b>eingeschwungen</b>: alle Ableitungen sind 0, aus der DGL \(T\dot x_a + x_a = K_P x_e\) bleibt \(x_a = K_P x_e\). Ein PT1-Glied läuft nach einem Sprung immer exponentiell vom aktuellen Wert zum neuen Endwert \(K_P\cdot x_{e,\text{neu}}\):
\(x_a(t) = x_\text{end} + (x_a(0) - x_\text{end})\,e^{-t/T}\). Nach \(T\) sind 63 % des <i>Sprungs</i> (nicht des Endwerts!) geschafft.''',
r'''<li><b>Anfangswert:</b> \(x_a = K_P\cdot 1{,}5 = 3\) – für \(t &lt; 0\) eine waagrechte Linie.</li>
<li><b>Neuer Endwert:</b> \(K_P\cdot 2 = 4\) – als strichlierte Asymptote einzeichnen.</li>
<li><b>Sprung des Ausgangs:</b> \(4 - 3 = 1\).</li>
<li><b>Tangente:</b> von \((0\,|\,3)\) bis \((T\,|\,4) = (1\,|\,4)\) zeichnen.</li>
<li><b>63-%-Punkt:</b> \(3 + 0{,}63\cdot 1 \approx 3{,}63\) bei \(t = 1\) s markieren.</li>
<li><b>Kurve:</b> startet tangential an der Tangente, geht durch den 63-%-Punkt und schmiegt sich an die Asymptote (nach ca. \(5T\) praktisch erreicht).</li>''')
H['a30'] = (r'''Totzeitglied: \(x_a(t) = x_e(t - T_t)\). Was am Eingang zum Zeitpunkt \(t\) passiert, erscheint am Ausgang zum Zeitpunkt \(t + T_t\) – Höhe und Form bleiben exakt gleich.''',
r'''<li>Alle Sprungstellen des Eingangs mit ihren Werten auflisten (5 s → 2, 10 s → 0, 15 s → −1, 20 s → 0, 30 s → 1, 35 s → 0).</li>
<li>Zu jeder Zeit \(T_t = 10\) s addieren, die Werte unverändert übernehmen.</li>
<li>Als Treppenfunktion zeichnen; vor 15 s ist der Ausgang 0 (vorher lag 0 an).</li>
<li>Kontrollieren, was über den Diagrammrand hinausgeht (der letzte Puls beginnt bei 40 s).</li>''')
H['a31'] = (r'''Bei stückweise konstantem Eingang reagiert jedes Glied auf jeden Sprung so, wie es seiner Sprungantwort entspricht – <b>ausgehend vom Wert, den es gerade hat</b>. Man zeichnet also Abschnitt für Abschnitt und hängt die Stücke aneinander.''',
r'''<li><b>P-Glied:</b> jeden Eingangswert mit \(K_P\) multiplizieren, Sprünge an denselben Stellen.</li>
<li><b>I-Glied:</b> in jedem Abschnitt ist die Steigung \(K_I\cdot x_e\). Geraden aneinanderhängen; bei \(x_e = 0\) waagrecht, bei \(x_e &lt; 0\) fallend. Der Ausgang springt nie.</li>
<li><b>Totzeitglied:</b> ganzen Eingang um \(T_t\) nach rechts verschieben.</li>
<li><b>PT1:</b> Zielwert im Abschnitt ist \(K_P\cdot x_e\). Vom aktuellen Wert aus einen e-Bogen zum Zielwert zeichnen; die Tangente am Sprung erreicht den Zielwert nach \(T\). Ist der Abschnitt kurz, wird der Zielwert nicht erreicht.</li>
<li><b>PT2:</b> an jeder Sprungstelle beginnt die Kurve <i>waagrecht</i> (die Steigung kann nicht springen). Kriechfall: langsamer, S-förmiger als PT1. Schwingfall: überschießt den Zielwert und schwingt ein.</li>''')
H['a32'] = (r'''Die Totzeit ist eine reine <b>Laufzeit</b>: die Zeit, die das Material vom Eingang bis zum Ausgang braucht. Bei konstanter Geschwindigkeit gilt \(t = \frac{s}{v}\).''',
r'''<li>Weg (Bandlänge) und Geschwindigkeit identifizieren.</li><li>\(T_t = \frac{L}{v}\) einsetzen.</li><li>Einheit kontrollieren: \(\frac{\mathrm m}{\mathrm m/\mathrm s} = \mathrm s\).</li>''')
H['a33'] = (r'''I-Glied mit Vorzustand: \(x_a(t) = x_a(0) + K_I\int_0^t x_e\,d\tilde t\). Bei konstantem Eingang ist das eine <b>Gerade</b> mit Startwert \(x_a(0)\) und Steigung \(K_I\cdot x_e\). Ist der Eingang 0, ändert sich der Ausgang nicht.''',
r'''<li>Vor dem Sprung (\(x_e = 0\)): Steigung 0 → \(x_a\) bleibt konstant 2.</li>
<li>Nach dem Sprung: Steigung \(K_I\cdot x_e = 0{,}5\cdot(-1) = -0{,}5\) pro Sekunde.</li>
<li>Geradengleichung aufstellen: \(x_a(t) = 2 - 0{,}5t\).</li>
<li>Ein paar Punkte berechnen (z. B. \(t = 2 \Rightarrow 1\)), Nullstelle \(t = 4\) s.</li>
<li>Zeichnen: waagrecht bis 0, dann fallende Gerade durch die berechneten Punkte.</li>''')
H['a34'] = (r'''Der Zufluss in \(\frac{\mathrm m^3}{\mathrm s}\) ist die zeitliche Änderung des Volumens: \(x_e = \dot V\). Beim Zylinder ist \(V = A\cdot h\) mit der Kreisfläche \(A = \frac{\pi D^2}{4}\). Ein I-Glied ist definiert durch \(\dot x_a = K_I\,x_e\).''',
r'''<li>Volumen durch die Höhe ausdrücken: \(V = A\cdot h\).</li>
<li>Nach der Zeit ableiten (\(A\) ist konstant): \(\dot V = A\cdot\dot h\).</li>
<li>Bezeichnungen einsetzen: \(x_e = A\cdot\dot x_a \Rightarrow \dot x_a = \frac1A x_e\).</li>
<li>Mit der I-Glied-Definition vergleichen → \(K_I = \frac1A\).</li>
<li>\(A = \frac{\pi D^2}{4}\) einsetzen → \(K_I = \frac{4}{\pi D^2}\); Einheit \(\frac{\mathrm m}{\mathrm m^3/\mathrm s\cdot\mathrm s} = \frac1{\mathrm m^2}\).</li>''')
H['a35'] = (r'''Beim I-Glied mit <b>konstantem</b> Eingang wächst der Ausgang linear: \(\Delta x_a = K_I\cdot x_e\cdot\Delta t\). Wichtig: Es zählt nur der <b>Zuwachs</b> \(\Delta x_a\), nicht der absolute Wasserstand. Für saubere Einheiten in SI umrechnen: \(1\ \mathrm L = 1\ \mathrm{dm^3} = 0{,}001\ \mathrm{m^3}\).''',
r'''<li>Einheiten umrechnen: \(3\ \frac{\mathrm L}{\mathrm s} = 0{,}003\ \frac{\mathrm m^3}{\mathrm s}\), 20 cm = 0,2 m, 140 cm = 1,4 m.</li>
<li>Zuwachs berechnen: \(\Delta x_a = 1{,}4 - 0{,}2 = 1{,}2\) m (häufiger Fehler: 1,4 m verwenden).</li>
<li>Formel nach \(K_I\) umformen: \(K_I = \frac{\Delta x_a}{x_e\,\Delta t}\).</li>
<li>Einsetzen und ausrechnen.</li>
<li>Einheit bestimmen und plausibel prüfen: \(\frac1{K_I}\) ist die Grundfläche des Behälters.</li>''')
H['a36'] = (r'''<b>Analogie Translation ↔ Rotation:</b> Kraft \(F\) ↔ Drehmoment \(M\), Masse \(m\) ↔ Trägheitsmoment \(J\), Beschleunigung \(a\) ↔ Winkelbeschleunigung \(\alpha\), Geschwindigkeit \(v\) ↔ Winkelgeschwindigkeit \(\omega\). Grundgesetze: \(F = m a\), \(M = J\alpha\). Weiters \(\alpha = \dot\omega\) und \(\omega = 2\pi n\) (Drehzahl \(n\) in Umdrehungen pro Sekunde).
<b>P oder I?</b> Ist der Ausgang selbst proportional zum Eingang → P. Ist seine <i>Änderungsrate</i> proportional zum Eingang → I.''',
r'''<li>Grundgleichung \(M = J\alpha\) hinschreiben und nach der Ausgangsgröße umformen: \(\alpha = \frac1J M\) → direkt proportional → P-Glied, \(K_P = \frac1J\).</li>
<li>Für die Drehzahl: \(\alpha = \dot\omega\) einsetzen → \(\dot\omega = \frac1J M\) → die Änderung ist proportional → I-Glied mit \(K_I = \frac1J\) für \(\omega\).</li>
<li>Auf Drehzahl umrechnen: \(n = \frac{\omega}{2\pi} \Rightarrow \dot n = \frac{1}{2\pi J}M\) → \(K_I = \frac{1}{2\pi J}\).</li>
<li>Einheiten: \(\frac{1}{\mathrm{kg\,m^2}}\) (bei Zahlenwerten einsetzen, z. B. Test A).</li>
<li>Blockschaltbilder mit den passenden Symbolen (Sprung bzw. Rampe) und Parametern zeichnen.</li>''')
H['a37'] = (r'''In der Parallelschaltung bekommen beide Glieder <b>dasselbe</b> Eingangssignal, und der Summenpunkt addiert die Ausgänge: \(x_a = x_{a,1} + x_{a,2}\). Das gilt zu jedem Zeitpunkt, also auch für die Sprungantworten.''',
r'''<li>Beide Einzel-Sprungantworten dünn einzeichnen.</li><li>An markanten Stellen addieren: bei \(t = 0^+\), bei ein paar Zwischenzeiten, Endwert bzw. Verhalten für große \(t\).</li><li>Auch die Steigungen addieren sich (z. B. Rampe + Schwingung = schwingende Rampe).</li><li>Die Summenkurve durch diese Punkte zeichnen.</li>''')
H['a38'] = (r'''<b>Trennung der Variablen:</b> alle \(T_1\) auf eine Seite, alle \(t\) auf die andere, dann beide Seiten integrieren. Die Integrationskonstante bestimmt man aus dem Anfangswert. Danach vergleicht man mit der PT1-Form \(T\dot x_a + x_a = K_P x_e\).''',
r'''<li>DGL hinschreiben: \(\frac{dT_1}{dt} = \frac{z}{m_1}(T_0 - T_1)\).</li>
<li>Trennen: \(\frac{dT_1}{T_0 - T_1} = \frac{z}{m_1}dt\).</li>
<li>Integrieren: links \(-\ln|T_0 - T_1|\) (innere Ableitung −1!), rechts \(\frac{z}{m_1}t + C_1\).</li>
<li>Mit −1 multiplizieren, e-hoch: \(T_0 - T_1 = C\,e^{-zt/m_1}\).</li>
<li>Nach \(T_1\) auflösen, \(t = 0\) einsetzen → \(C = T_0 - T_1(0)\).</li>
<li>Vergleich mit der PT1-Lösung → \(T = \frac{m_1}{z}\), \(K_P = 1\).</li>''')
H['a39'] = (r'''<b>Reihenschaltung:</b> Der Ausgang des ersten Glieds ist der Eingang des zweiten. Beim PT1 ist die Steigung proportional zur Differenz „Eingang − Ausgang“ (\(\dot x_a = \frac1T(K_P x_e - x_a)\)). Ist diese Differenz 0, ist auch die Steigung 0.''',
r'''<li>Becken 1 ist ein PT1 (aus Beispiel 16) mit \(T_1 = \frac{m_1}{z}\).</li>
<li>Becken 2 bekommt als „Eingang“ Wasser mit Temperatur \(T_1(t)\). Am Anfang ist \(T_1 = T_2\) → Differenz 0 → <b>Startsteigung 0</b>.</li>
<li>Mit steigendem \(T_1\) wächst die Differenz → \(T_2\) wird schneller, später langsamer → S-Form (wie PT2-Kriechfall).</li>
<li>Größere Becken → größere Zeitkonstanten → alles verzögert. Ein drittes Becken: noch flacherer Start.</li>''')
H['a40'] = (r'''Das D-Glied gibt die <b>Ableitung</b> des Eingangs aus. Ein Sprung hat bei \(t=0\) unendlich große Steigung, sonst Steigung 0. Das DT1-Glied (D + PT1 in Reihe) verteilt diesen Ausschlag über die Zeit, die Fläche \(\int h\,dt = K_D\) bleibt gleich.''',
r'''<li>D-Glied: Steigung des Eingangs überlegen → nur bei \(t = 0\) ≠ 0 → senkrechter Pfeil (Impuls).</li><li>DT1: Startwert \(\frac{K_D}{T}\), dann exponentiell abklingend mit \(T\).</li><li>Kontrolle: Fläche unter der Kurve = Starthöhe · \(T\) = \(K_D\).</li>''')
H['a42'] = (r'''Der Zwei-Punkt-Regler kennt nur <b>Ein</b> (volle Leistung) und <b>Aus</b>. Mit Hysterese schaltet er bei \(w + \Delta\) aus und bei \(w - \Delta\) ein. Während „Ein“ verhält sich die PT1-Strecke wie bei einem Sprung auf volle Leistung (Bogen Richtung \(K_S\)), während „Aus“ wie bei einem Sprung auf 0 (Bogen Richtung Umgebung). Die Steigung eines PT1-Bogens ist umso größer, je weiter die Kurve von ihrer Asymptote entfernt ist.''',
r'''<li>Punktierte Linie beschriften: \(K_S\) = Temperatur bei Dauerheizen (Asymptote beim Aufheizen).</li>
<li>Bei 0 starten, Heizung ein: e-Bogen Richtung \(K_S\) bis zur Linie \(w + \Delta\).</li>
<li>Dort Heizung aus: e-Bogen Richtung 0 bis \(w - \Delta\).</li>
<li>Dort wieder ein, Bogen Richtung \(K_S\) bis \(w + \Delta\) … periodisch wiederholen; alle Aufheiz- bzw. Abkühlstücke sind gleich (Copy-Paste).</li>
<li>Heizleistung in anderer Farbe als Rechtecksignal: ein, solange die Temperatur steigt; aus, solange sie fällt.</li>''')
H['a43'] = (r'''Die Steigung eines PT1-Bogens ist proportional zum <b>Abstand zur Asymptote</b>: beim Heizen der Abstand zu \(K_S\), beim Abkühlen der Abstand zur Umgebung (0).''',
r'''<li>Für \(w_1\): Abstand zu \(K_S\) groß → steiles Heizen (kurz); Abstand zu 0 klein → flaches Abkühlen (lang).</li><li>Für \(w_2\): umgekehrt.</li><li>Beide Verläufe mit diesen Steigungen zwischen den Hysteresegrenzen zeichnen.</li>''')
H['a44'] = (r'''Die <b>Kennlinie</b> zeigt die Stellgröße \(y\) über der Regeldifferenz \(e = w - x\). Bei Hysterese hängt \(y\) zwischen \(-\Delta\) und \(+\Delta\) von der Vorgeschichte ab. Eine <b>Funktion</b> verlangt, dass jedem \(e\) genau ein \(y\) zugeordnet ist.''',
r'''<li>Achsen beschriften: rechts „zu kalt“ (\(e &gt; 0\)), links „zu warm“.</li><li>Unteren Ast \(y = 0\) bis \(e = +\Delta\), dort senkrecht hoch (einschalten).</li><li>Oberen Ast \(y = 1\) bis \(e = -\Delta\), dort senkrecht hinunter (ausschalten); Pfeile für die Durchlaufrichtung.</li><li>Hysteresebreite \(2\Delta\) markieren und begründen, warum es keine Funktion ist.</li>''')
H['a45'] = (r'''Eine PT2-Strecke hat Trägheit „zweiter Ordnung“: Nach einer Umschaltung bleibt die Steigung erst erhalten und ändert sich nur allmählich (Anfangssteigung einer PT2-Sprungantwort ist 0 – bezogen auf die neue Richtung).''',
r'''<li>Aufheizen wie gewohnt bis \(w + \Delta\).</li><li>Nach dem Ausschalten läuft die Kurve mit ihrer Steigung weiter nach oben, wird flacher und kehrt erst dann um → Überschwingen über \(w + \Delta\).</li><li>Ebenso unten unter \(w - \Delta\).</li><li>Ecken rund zeichnen; Schwankung größer als \(2\Delta\).</li>''')
H['a2325'] = (r'''Sprungantwort = Antwort auf \(x_e = \sigma(t)\) mit allen Anfangswerten 0. Endwert aus der DGL: Ableitungen null setzen.''',
r'''<li>PT2: Ableitungen → 0 ergibt \(x_a = K_P\); Start mit Steigung 0; Form je nach \(d\).</li><li>Totzeit: Einheitssprung um \(T_t\) nach rechts verschieben.</li>''')
H['tA1'] = (RK_BG, RK_STEPS + r'''<li><b>Besonderheit hier:</b> Die Angabe sagt, dass der Wind beeinflusst, <i>wie stark gezittert wird</i> – also wirkt eine Störung direkt auf die Reaktion. Das ist der Hinweis auf eine Störgrößenaufschaltung (strichliert von \(z\) zum Regler).</li>''')
H['tA2'] = (RUECK_BG, RUECK_STEPS)
H['tA3'] = (H['a36'][0], r'''<li>Translation: \(F = m a \Rightarrow a = \frac1m F\) → P-Glied, \(K_P = \frac1m\). Masse in kg umrechnen (430 g = 0,43 kg).</li>
<li>Rotation: \(M = J\alpha\), \(\alpha = \dot\omega\), \(\omega = 2\pi n\) → \(\dot n = \frac{1}{2\pi J}M\) → I-Glied.</li>
<li>Zahlen einsetzen, Einheiten angeben.</li>
<li>Beide Blockschaltbilder mit Symbol (Sprung bzw. Rampe), Ein-/Ausgangsgröße und Parameter zeichnen.</li>''')
H['tA4'] = (r'''Ein PT1-Glied erkennt man an: verzögerter Anstieg mit „Knick“ am Sprung (Anfangssteigung ≠ 0), kein Überschwingen, nähert sich einem Endwert. \(K_P = \frac{\text{Endwert Ausgang}}{\text{Eingangswert}}\). \(T\) = Zeit bis 63 % des Sprungs bzw. bis die Anfangstangente den Endwert erreicht. Halbiert man \(T\), läuft alles doppelt so schnell; halbiert man \(K_P\), halbieren sich die Endwerte.''',
GG_CHECK + r'''<li><b>\(K_P\) bestimmen:</b> bei jeder Stufe Ausgang ÷ Eingang rechnen (3 ÷ 2, 1,5 ÷ 1, 6 ÷ 4) – alle müssen gleich sein.</li>
<li><b>\(T\) bestimmen:</b> Beim ersten Sprung (2 s) Tangente anlegen oder 63 % von 3 (≈ 1,9) suchen → bei 2,5 s → \(T = 0{,}5\) s.</li>
<li><b>Halbe Parameter:</b> neue Endwerte = halb so hoch, neue Zeitkonstante 0,25 s → gleiche Sprungzeitpunkte, steilerer Anstieg.</li>
<li><b>Sprungantwort:</b> Eingang \(\sigma(t)\) (Höhe 1 ab \(t = 0\)) → Endwert \(K_P = 1{,}5\), Tangente erreicht 1,5 bei 0,5 s.</li>''')
H['tB1'] = (RK_BG, RK_STEPS)
H['tB2'] = (H['a28'][0], r'''<li>Anfangssteigung des PT1: \(\frac{K_P\hat x_e}{T}\) (Ableitung der Sprungantwort bei \(t = 0\)).</li>
<li>Für beide Glieder gleichsetzen, \(\hat x_e\) kürzt sich.</li>
<li>Diesmal nach \(T_2\) umformen: \(T_2 = T_1\cdot\frac{K_{P,2}}{K_{P,1}}\).</li>
<li>Einsetzen und mit der Probe kontrollieren (beide Quotienten \(K_P/T\) gleich).</li>''')
H['tB3'] = (RUECK_BG, RUECK_STEPS + r'''<li><b>Beim Auto:</b> Kette \(v\) → Luftwiderstand → Verbrauch verfolgen. Kommt sie zu \(v\) zurück? Laut Angabe nicht → keine Rückkopplung.</li>''')
H['tB4'] = (r'''Beim I-Glied ist die <b>Steigung</b> des Ausgangs \(K_I\cdot x_e\). Rückwärts gilt also \(x_e = \frac{\text{Steigung}}{K_I}\). Knickstellen im Ausgang = Sprungstellen im Eingang. Ein Totzeitglied verschiebt das <b>Eingangssignal</b> um \(T_t\).''',
r'''<li>Ausgang in Abschnitte mit konstanter Steigung zerlegen (Knicke bei 2, 6, 8 s).</li>
<li>In jedem Abschnitt die Steigung mit einem Steigungsdreieck ablesen: \(\frac{\Delta x_a}{\Delta t}\) (z. B. 2 bis 6 s: \(\frac{2}{4} = 0{,}5\)).</li>
<li>Durch \(K_I = 0{,}25\) dividieren → Eingangswert des Abschnitts; als Treppenfunktion zeichnen.</li>
<li><b>\(K_I\) kleiner:</b> alle Steigungen werden im selben Verhältnis kleiner, Knicke bleiben an denselben Stellen.</li>
<li><b>Totzeitglied:</b> das eben gefundene Eingangssignal (Rechtecke!) um 3 s nach rechts verschieben.</li>''')

def block(bg, steps):
    return ('<div class="how"><div class="how-h">Hintergrundwissen</div><p>' + bg.replace('\n', '<br>') +
            '</p><div class="how-h">Vorgehen Schritt für Schritt</div><ol>' + steps + '</ol></div><div class="lsg-h">Lösung</div>')

s = re.sub(r'<div class="how">.*?</div><div class="lsg-h">Lösung</div>', '', s, flags=re.S)  # idempotent
for aid, (bg, st) in H.items():
    m = re.search(r'<article id="%s">\s*<h2>.*?</h2>\s*(<div class="ang">.*?</div>)?' % aid, s, flags=re.S)
    assert m, aid
    s = s[:m.end()] + '\n  ' + block(bg, st) + s[m.end():]
css = '''.how { background: var(--accent-soft); border-radius: 10px; padding: 10px 16px 6px; margin: 4px 0 14px; font-size: 14.5px; }
.how p { margin: 2px 0 8px; } .how ol { margin: 2px 0 6px; padding-left: 22px; } .how li { margin: 3px 0; }
.how-h, .lsg-h { font-weight: 700; font-size: 13px; text-transform: uppercase; letter-spacing: .06em; color: var(--accent); margin-top: 4px; }
.lsg-h { color: var(--ok); margin: 6px 0 4px; }
'''
if '.how {' not in s:
    s = s.replace('@media (max-width: 760px)', css + '@media (max-width: 760px)', 1)
P.write_text(s)
print('ok', len(H))
