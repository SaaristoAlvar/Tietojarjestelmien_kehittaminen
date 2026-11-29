# T01 – Valitse edustajadatan lähde

## 1. Tietolähde

- Tietolähde: Eduskunnan avoin data
- Lähteen omistaja: Suomen eduskunta
- Rajapinta: https://api.eduskunta.fi/
- Hakumenetelmä: POST /api/v1/search/dataset
- Tiedostomuoto: NDJSON
- Päivitystiheys: Lähes reaaliaikainen
- Aineiston aikaväli: 1907–
- Aineiston hakupäivä: 29.11.2026
- Julkaisuajankohta: Ei vahvistettu
- Käyttöehdot: CC Nimeä 4.0 (CC BY 4.0)
- Kustannukset: Maksuton
- Tunnistautuminen: Ei vaadita

## 2. Käyttöehdot

Eduskunnan avoin data on tarjolla CC Nimeä 4.0 -lisenssillä.
Dataa saa hyödyntää ja muokata vapaasti, mutta datan
lähde on ilmoitettava.

Lisenssi: https://creativecommons.org/licenses/by/4.0/

## 3. Datan hakeminen

Aineisto haettiin Eduskunnan avoimen datan rajapinnasta
käyttämällä POST Search datasets -toimintoa.

Rajapintakysely:

```json
{
    "category": "kansanedustaja",
    "sort": [
        {
            "property": "henkilonro",
            "ascending": false
        }
    ]
}
```

Rajapinta palauttaa jobId-tunnisteen, jonka avulla
haun tilaa voidaan tarkistaa seuraavalla toiminnolla:

GET /api/v1/search/dataset/status/{jobId}

Kun haun tila on COMPLETED, aineisto voidaan ladata
resultUrl-kentässä olevan linkin kautta.

## 4. Tietokenttien vertailu

| Tarvittava tieto | Rajapinnan tietokenttä | Puuttuvat arvot |
|---|---|---:|
| Edustajan tunniste | henkilonro | Ei erikseen tarkistettu |
| Etunimet | etunimet | 0 |
| Sukunimi | sukunimi | 0 |
| Eduskuntaryhmä | viimeisinEduskuntaryhma | 0 |
| Vaalipiiri | viimeisinVaalipiiri | 0 |
| Syntymävuosi | syntymavuosi | 0 |
| Sukupuoli | sukupuolikoodi | 0 |
| Edustajan tila | edustajantoimenTila | Käytetty suodatuksessa |

## 5. Datan testaus

Aineisto ladattiin ja tarkistettiin Pythonilla
PyCharm-ympäristössä.

Aineisto sisältää sekä nykyisiä että entisiä
kansanedustajia. Nykyiset kansanedustajat suodatettiin
käyttämällä edustajantoimenTila-kentän arvoa "Nykyinen".

Testauksen tulokset:

- Nykyisiä yksilöllisiä kansanedustajia: 200
- Tarkistettuja tietokenttiä: 6
- Puuttuvia arvoja tarkistetuissa kentissä: 0
- Aineiston lukeminen Pythonilla onnistui.

Testauksessa käytetty tiedosto: test_mp_data.py

## 6. Vertailu aikaisempaan aineistoon

Projektissa aikaisemmin käytetty JSON-tiedosto sisältää
kansanedustajien perustietoja.

Eduskunnan avoimen datan rajapinta tarjoaa laajemman
aineiston, joka sisältää esimerkiksi:

- Sukupuolen
- Syntymävuoden
- Vaalipiirin
- Eduskuntaryhmän
- Koulutustietoja
- Työhistoriaa
- Kansanedustajan nykyisen tilan
- Valiokuntajäsenyyksiä

Uuden rajapinnan etuna on myös lähes reaaliaikainen
päivittyminen lähdejärjestelmien datasta.

## 7. Huomiot ja rajoitukset

- Aineisto sisältää myös entisiä kansanedustajia,
  joten nykyiset kansanedustajat tulee suodattaa.
- Tarkkaa ikää ei voida määrittää pelkän syntymävuoden
  perusteella.
- Eduskuntaryhmä ei välttämättä vastaa suoraan
  puoluejäsenyyttä.
- Sisäkkäisten tietokenttien sisältöä ei ole vielä
  tarkistettu kokonaisuudessaan.
- Aineiston alkuperäistä julkaisuajankohtaa ei ole
  vahvistettu.
- Aineiston latauslinkki on väliaikainen.
- Rajapinnan yleisessä ohjeistuksessa mainitaan
  10 000 tietueen latausraja. Dataset Search -toiminnon
  tarkat rajoitukset tulee tarvittaessa selvittää erikseen.

## 8. Johtopäätös

Eduskunnan avoimen datan rajapintaa suositellaan
projektin ensisijaiseksi tietolähteeksi.

Rajapinta tarjoaa ajantasaista ja kattavaa tietoa
kansanedustajista. Testauksen perusteella aineisto
sisältää 200 nykyistä kansanedustajaa, eikä kuudessa
tarkistetussa tietokentässä havaittu puuttuvia arvoja.

Tietolähteen lopullinen käyttöönotto sovitaan
projektiryhmän kanssa.

## 9. Lähteet

- Eduskunnan avoimen datan rajapinta:
  https://api.eduskunta.fi/
- CC Nimeä 4.0 -lisenssi:
  https://creativecommons.org/licenses/by/4.0/

Tiedot tarkistettu 29.11.2026.