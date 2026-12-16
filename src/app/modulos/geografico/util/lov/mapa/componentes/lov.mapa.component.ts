import { Component, OnInit, Output, Input, EventEmitter, ViewChild, AfterViewInit, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';

import Map from 'ol/Map.js';
import View from 'ol/View.js';
import { Tile as TileLayer, Vector as VectorLayer } from 'ol/layer.js';
import { OSM, Vector as VectorSource } from 'ol/source.js';
import { Circle as CircleStyle, Fill, Icon, Stroke, Style, RegularShape, Text } from 'ol/style.js';
import { defaults as defaultControls } from 'ol/control.js';
import WKT from 'ol/format/WKT.js';
import Geometry from 'ol/geom/Geometry';
import Feature from 'ol/Feature';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-lov-mapa',
    templateUrl: 'lov.mapa.html',
    styleUrls: ['lov.mapa.scss'],
    standalone: true,
    imports: [SharedModule]
})
export class LovMapaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('mapa', { static: false })
    mapa: ElementRef;

    /**
     * Tipo de capa
     * POINT
     * LINESTRING
     * POLYGON
     * MULTIPOINT
     * MULTILINESTRING
     * MULTIPOLYGON
     */
    @Input()
    public tipoCapa: string = null;

    @Input()
    public sridSource: any = null;

    @Input()
    public registroExterno: any = null;

    @Output() eventoMapa = new EventEmitter();
    displayLov = false;

    vectorSource: VectorSource<Feature<Geometry>> = null;

    wktFormat = new WKT();

    mapaol: any = null;

    dialogmapa = false;

    geom: string = null;

    geom_srid: string = null;

    gosm_ids: string = null;

    gosm_type: string = null;

    registroRetorno: any = {};

    urlGeolocalizadorSearch = 'https://nominatim.openstreetmap.org/search?';

    urlGeolocalizadorReverse = 'https://nominatim.openstreetmap.org/reverse?';

    urlGeolocalizadorLookup = 'https://nominatim.openstreetmap.org/lookup?';

    respGeolocSearch: any = null;

    respGeolocReverse: any = null;

    respGeolocLookup: any = null;

    datobusqueda = null;

    mostrarBusqueda = true;

    public consultaRegistro: boolean = false;

    /**
     * Codigo de servicio actual invocado
     * 0->Geolocalizador busqqueda
     * 1->Geolocalizador reverse
     */
    servActual = null;


    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'LOVMAPA', false, false);
    }

    ngOnInit() {
        super.initLov(this.formFiltros);
        this.componentehijo = this;
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = '0';
    }

    ngAfterViewInit() {

    }

    iniciarMapa() {
        const raster = new TileLayer({
            source: new OSM(),
        });

        const image = new CircleStyle({
            radius: 5,
            fill: null,
            stroke: new Stroke({ color: 'red', width: 1 })
        });

        const styles = {
            'Point': new Style({
                text: new Text({
                    text: '\uf041',
                    font: 'normal 20px FontAwesome',
                    textBaseline: 'middle',
                    fill: new Fill({
                        color: 'white',
                    })
                }),
                image: new RegularShape({
                    radius: 16,
                    fill: new Fill({
                        color: '#369'
                    }),
                    stroke: new Stroke({
                        color: 'white',
                        width: 3
                    }),
                    points: 100,
                    angle: 10
                })
            }),
            'LineString': new Style({
                stroke: new Stroke({
                    color: 'green',
                    width: 1
                })
            }),
            'MultiLineString': new Style({
                stroke: new Stroke({
                    color: 'green',
                    width: 1
                })
            }),
            'MultiPoint': new Style({
                image: image
            }),
            'MultiPolygon': new Style({
                stroke: new Stroke({
                    color: 'yellow',
                    width: 1
                }),
                fill: new Fill({
                    color: 'rgba(255, 255, 0, 0.1)'
                })
            }),
            'Polygon': new Style({
                stroke: new Stroke({
                    color: 'blue',
                    lineDash: [4],
                    width: 3
                }),
                fill: new Fill({
                    color: 'rgba(0, 0, 255, 0.1)'
                })
            }),
            'GeometryCollection': new Style({
                stroke: new Stroke({
                    color: 'magenta',
                    width: 2
                }),
                fill: new Fill({
                    color: 'magenta'
                }),
                image: new CircleStyle({
                    radius: 10,
                    fill: null,
                    stroke: new Stroke({
                        color: 'magenta'
                    })
                })
            }),
            'Circle': new Style({
                stroke: new Stroke({
                    color: 'red',
                    width: 2
                }),
                fill: new Fill({
                    color: 'rgba(255,0,0,0.2)'
                })
            })
        };

        this.vectorSource = new VectorSource({
            features: [],
        });

        const styleFunction = function (feature) {
            return styles[feature.getGeometry().getType()];
        };

        const vector = new VectorLayer({
            source: this.vectorSource,
            style: styleFunction
        });


        if (this.estaVacio(this.mapaol) || this.mapaol.disposed_) {
            this.mapaol = new Map({
                layers: [raster, vector],
                target: 'map',
                controls: defaultControls({
                    attributionOptions: {
                        collapsible: false
                    },
                    attribution: false
                }),
                view: new View({
                    projection: 'EPSG:4326',
                    center: [-78.59267809424162, -1.2384508421732379],
                    zoom: 7
                })
            });

            this.mapaol.on('click', (evt) => {
                this.registroRetorno.coordinate = evt.coordinate;

                const feature = this.dibujarGeometriaFromCoordinate(this.registroRetorno.coordinate[0], this.registroRetorno.coordinate[1]);
                setTimeout(() => {
                    this.centrarMapaFeature(feature, this.mapaol.getView().getZoom(), this.mapaol.getView().getZoom(), 1000);
                }, 1);
            });

            this.mapaol.on('movestart', (evt) => {
                // this.mostrarBusqueda = false;
            });

            this.mapaol.on('moveend', (evt) => {
            });
        }
    }

    // iniciarMapaPrueba() {
    //     var raster = new TileLayer({
    //         source: new OSM(),
    //     });


    //     var geoMarker = new Feature({
    //         type: 'geoMarker',
    //         geometry: new Point(-0.195823, -78.511177)
    //     });
    //     var startMarker = new Feature({
    //         type: 'geoMarker',
    //         geometry: new Point(-78.511456, -0.192154)
    //     });
    //     var endMarker = new Feature({
    //         type: 'icon',
    //         geometry: new Point(-78.507304, -0.195233)
    //     });

    //     var image = new CircleStyle({
    //         radius: 5,
    //         fill: null,
    //         stroke: new Stroke({ color: 'red', width: 1 })
    //     });

    //     var styles = {
    //         'Point': new Style({
    //             text: new Text({
    //                 text: '\uf041',
    //                 font: 'normal 20px FontAwesome',
    //                 textBaseline: 'center',
    //                 fill: new Fill({
    //                     color: 'white',
    //                 })
    //             }),
    //             image: new RegularShape({
    //                 radius: 16,
    //                 fill: new Fill({
    //                     color: '#369'
    //                 }),
    //                 stroke: new Stroke({
    //                     color: 'white',
    //                     width: 3
    //                 }),
    //                 points: 100,
    //                 angle: 10
    //             })
    //         }),
    //         'LineString': new Style({
    //             stroke: new Stroke({
    //                 color: 'green',
    //                 width: 1
    //             })
    //         }),
    //         'MultiLineString': new Style({
    //             stroke: new Stroke({
    //                 color: 'green',
    //                 width: 1
    //             })
    //         }),
    //         'MultiPoint': new Style({
    //             image: image
    //         }),
    //         'MultiPolygon': new Style({
    //             stroke: new Stroke({
    //                 color: 'yellow',
    //                 width: 1
    //             }),
    //             fill: new Fill({
    //                 color: 'rgba(255, 255, 0, 0.1)'
    //             })
    //         }),
    //         'Polygon': new Style({
    //             stroke: new Stroke({
    //                 color: 'blue',
    //                 lineDash: [4],
    //                 width: 3
    //             }),
    //             fill: new Fill({
    //                 color: 'rgba(0, 0, 255, 0.1)'
    //             })
    //         }),
    //         'GeometryCollection': new Style({
    //             stroke: new Stroke({
    //                 color: 'magenta',
    //                 width: 2
    //             }),
    //             fill: new Fill({
    //                 color: 'magenta'
    //             }),
    //             image: new CircleStyle({
    //                 radius: 10,
    //                 fill: null,
    //                 stroke: new Stroke({
    //                     color: 'magenta'
    //                 })
    //             })
    //         }),
    //         'Circle': new Style({
    //             stroke: new Stroke({
    //                 color: 'red',
    //                 width: 2
    //             }),
    //             fill: new Fill({
    //                 color: 'rgba(255,0,0,0.2)'
    //             })
    //         })
    //     };


    //     var wkt = 'MULTIPOLYGON(((-78.7499199155306 -1.69684036281838,-78.7502861419923 -1.69897028638584,-78.7489585852299 -1.70361351506781,-78.7476386594165 -1.70935812434996,-78.7452200611232 -1.71473485302887,-78.743778065213 -1.72438919072649,-78.7412373908712 -1.72854723632424,-78.7386890850143 -1.73111645189385,-78.7316469052917 -1.73381191611611,-78.726428217605 -1.73785802677596,-78.7224302759473 -1.74127876066598,-78.7170895118505 -1.74386252319792,-78.7108713351428 -1.74572578192918,-78.7101846757057 -1.75473793474756,-78.7066750368211 -1.7615888147662,-78.7043785137633 -1.76733580930584,-78.7008688754937 -1.77466531718076,-78.6908206262293 -1.79361935125922,-78.6888826974864 -1.7992392674951,-78.687982399461 -1.80149841603031,-78.6923465830491 -1.81282085071325,-78.6945057868483 -1.81928119177209,-78.7021278492278 -1.83923740103757,-78.7041344558556 -1.84253784453101,-78.7068582528408 -1.8471368408154,-78.707720408292 -1.84957277533378,-78.7077661906101 -1.85303069755907,-78.7078882666754 -1.85414101863961,-78.7085139006197 -1.85511484371712,-78.7092005718357 -1.85603430899007,-78.7096049451782 -1.85681000745152,-78.7104518393305 -1.85766593362868,-78.7111079918776 -1.85858539893559,-78.7117031071315 -1.859541223345,-78.7123592596908 -1.86046986781263,-78.7129848935581 -1.86138039240904,-78.7136181571726 -1.86235421746316,-78.7141217164764 -1.86335534175293,-78.714816017419 -1.86431986835174,-78.715472170014 -1.86527557346306,-78.7161664710028 -1.86627622066456,-78.7168607718897 -1.86719568590724,-78.7175092948639 -1.86818751162917,-78.7182722627461 -1.8690977976166,-78.7188826371112 -1.86987301895629,-78.7211257630518 -1.87283860129622,-78.7226059206208 -1.87450575014212,-78.7236511854074 -1.8747924486614,-78.7245743751628 -1.87479948086343,-78.7249482264089 -1.87285755077943,-78.7255357087289 -1.87122210912568,-78.7260926724267 -1.86962278811555,-78.7262147457954 -1.86858435033804,-78.7260774105335 -1.86759145108071,-78.7263825959526 -1.86657959687997,-78.726329186862 -1.8654511558329,-78.7262452591711 -1.86437683612773,-78.7266114819307 -1.8633648626368,-78.7273973367092 -1.86260477917551,-78.72750415068 -1.86151210089715,-78.7277025205685 -1.8603470620787,-78.7281984476742 -1.859334730791,-78.7290148211116 -1.85856558733673,-78.7297243791166 -1.85772444122547,-78.7297854150871 -1.85663176300191,-78.7304797137357 -1.85577261621148,-78.7310977156101 -1.85483228756079,-78.7315020866775 -1.85379325336509,-78.7319217170686 -1.85274503998548,-78.7322116430944 -1.85167906449112,-78.7321200857239 -1.85058674408584,-78.7320437876438 -1.84945830305328,-78.7321200828986 -1.84832056345247,-78.732181118876 -1.84722800443062,-78.7322116361627 -1.84611744474776,-78.7327380821812 -1.84529465719294,-78.7332263796394 -1.84429150507207,-78.7340198640461 -1.84349530099329,-78.7348896454392 -1.84295170264629,-78.7350880155093 -1.84192208628744,-78.73521771853 -1.84085646861728,-78.7354160886349 -1.83985379369951,-78.7354923840312 -1.83882441591156,-78.7358967551418 -1.83781232314933,-78.7367436470534 -1.83688069652949,-78.7368046830277 -1.83577907754467,-78.7370335719054 -1.83485770375355,-78.7370640891229 -1.83368384359087,-78.7369267537181 -1.83255564103828,-78.7367817888141 -1.8315627417582,-78.7366826017359 -1.83042535999081,-78.7366520816749 -1.82929691888041,-78.7363926714751 -1.82806953381703,-78.7359882977879 -1.82699592973633,-78.7356373316944 -1.82585914432673,-78.7353779216084 -1.82472200117125,-78.7352329565098 -1.82356673796263,-78.7353168819951 -1.82287138636106,-78.7356296967992 -1.82160668786781,-78.7360645863134 -1.82036881145489,-78.7364002905753 -1.81947437896173,-78.7365834013047 -1.81842664269283,-78.7363163617897 -1.81747916253055,-78.7361561374287 -1.81637802063909,-78.7362171734847 -1.81533064214841,-78.7362782091438 -1.81395817818639,-78.7371556201249 -1.8133423386164,-78.7377125848617 -1.81254673087429,-78.7376591758787 -1.81147241107909,-78.7374989514782 -1.81033514857337,-78.7379719897338 -1.80942235757557,-78.7384068796756 -1.80852756732372,-78.7389256958583 -1.80755147579739,-78.7393453264663 -1.80665668556382,-78.7395818446991 -1.80546446678687,-78.7396733992887 -1.80429966647109,-78.7396428792586 -1.80318016607719,-78.7396276187172 -1.80218702818678,-78.7393987271875 -1.80094152314072,-78.7392537627433 -1.80030982990992,-78.7390630195623 -1.79907338476847,-78.7388646469338 -1.79801742346635,-78.738544199576 -1.79691663937961,-78.7383305672977 -1.79559889308952,-78.7381627133624 -1.79456093244449,-78.7382618979117 -1.79363085645645,-78.7380787850362 -1.79291798130472,-78.7376286327177 -1.79130280652419,-78.7375981125993 -1.79010200494173,-78.73810166934 -1.78902661155043,-78.7385823373081 -1.78814076197498,-78.738864633494 -1.78689430260401,-78.7394444870716 -1.7859540931786,-78.7402227120406 -1.78504964648988,-78.740581304966 -1.78385718912225,-78.7409093794837 -1.78288145544403,-78.7416036779627 -1.78185076554117,-78.7423742734935 -1.78113598186055,-78.7432211657285 -1.78044802032155,-78.7439841317003 -1.77982359777786,-78.744937839438 -1.77927082017043,-78.7459449548781 -1.77874510315259,-78.7467994768876 -1.7781475027328,-78.7474098492445 -1.77729765439763,-78.7479362951004 -1.77631238368348,-78.7484779999886 -1.77507438789788,-78.7489815565851 -1.77387263197684,-78.7492257048009 -1.77292419747242,-78.7495614090448 -1.77199352513615,-78.7500420770406 -1.77112579546732,-78.7507058562082 -1.76955353488469,-78.7512933385442 -1.76784597112138,-78.7516900806012 -1.76731250619978,-78.7521707491045 -1.76686916388473,-78.7526590451362 -1.76462908947578,-78.7529413417897 -1.76376183688372,-78.7526514110269 -1.76089138128803,-78.7526437782859 -1.75830023421453,-78.752918440521 -1.75341536848165,-78.7549097741554 -1.74536702667115,-78.7583049578422 -1.72984052473345,-78.759701163266 -1.70943380855665,-78.7562525444735 -1.7013872609641,-78.7499199155306 -1.69684036281838)))';

    //     var format = new WKT();

    //     var feature = format.readFeature(wkt, {
    //         dataProjection: 'EPSG:4326',
    //         featureProjection: 'EPSG:4326'
    //     });


    //     var f2 = format.readFeature('POINT(-78.503230071399 -0.2020332556641439)', {
    //         dataProjection: 'EPSG:4326',
    //         featureProjection: 'EPSG:4326'
    //     });

    //     var source = new VectorSource({
    //         features: [feature, f2],
    //     });

    //     var styleFunction = function (feature) {
    //         return styles[feature.getGeometry().getType()];
    //     };

    //     var vector = new VectorLayer({
    //         source: source,
    //         style: styleFunction
    //     });



    //     var map = new Map({
    //         layers: [raster, vector],
    //         target: 'map2',
    //         controls: defaultControls({
    //             attributionOptions: {
    //                 collapsible: false
    //             }
    //         }),
    //         view: new View({
    //             projection: 'EPSG:4326',
    //             center: [-78.7499199155306, -1.69684036281838],
    //             zoom: 15
    //         })
    //     });

    //     map.on('click', (evt) => {
    //         this.dialogmapa = true;
    //     });

    //     var typeSelect = document.getElementById('type');

    //     var draw; // global so we can remove it later
    //     function addInteraction() {
    //         var value = typeSelect['value'];
    //         if (value !== 'None') {
    //             draw = new Draw({
    //                 source: source,
    //                 type: typeSelect['value']
    //             });
    //             map.addInteraction(draw);
    //         }
    //     }


    //     /**
    //      * Handle change event.
    //      */
    //     typeSelect.onchange = function () {
    //         map.removeInteraction(draw);
    //         addInteraction();
    //     };

    //     addInteraction();
    // }

    consultar() {

    }

    public postQueryGenerico(resp: any) {
        if (this.estaVacio(this.servActual)) {
            return;
        }

        if (this.consultaRegistro) {
            this.consultaRegistro = false;

            if (resp.length > 0) {

                let primerCoincidente: any = this.obtenerPrimerPrioritario(resp);

                if (primerCoincidente == null) {
                    primerCoincidente = resp[0];
                }

                this.seleccionaCiudad(primerCoincidente);
            }
        } else {
            if (this.servActual === 0) {
                this.mostrarBusqueda = true;
                this.respGeolocSearch = resp;
                this.verificarDialogMapa();
            } else if (this.servActual === 1) {
                this.respGeolocReverse = resp;
            }
        }
    }

    //permite filtrar por prioridad para mostar la mas exacta
    obtenerPrimerPrioritario(resultados: any[]): any | null {
        const prioridad = ['city', 'town', 'village', 'municipality'];

        for (const tipo of prioridad) {
            const encontrado = resultados.find(item => {
                const tipoItem = item.addresstype || item.type;
                return tipoItem === tipo;
            });
            if (encontrado) {
                return encontrado;
            }
        }

        return null;
    }


    cerrarMapa() {
        if (!this.estaVacio(this.mapaol)) {
            this.mapaol.dispose();
            this.mapaol = null;
        }
        this.displayLov = false;
    }

    seleccionaRegistro(evento: any) {
        if (!this.estaVacio(this.geom_srid)) {
            this.registroRetorno.geom_srid = this.geom_srid + ';' + this.geom;
            this.registroRetorno.geom = this.geom;
        } else {
            this.registroRetorno.geom_srid = 'SRID=' + this.sridSource + ';' + this.geom;
            this.registroRetorno.geom = this.geom;
        }
        this.registroRetorno.direccion = this.respGeolocReverse;

        this.eventoMapa.emit({ registro: this.registroRetorno });
        this.cerrarMapa();
    }

    showDialog() {
        this.displayLov = true;
        setTimeout(() => {
            this.iniciarMapa();

            this.actualizaGeometriaFromRegistro();
            const feature = this.dibujarGeometria();
            setTimeout(() => {
                this.centrarMapaFeature(feature, this.mapaol.getView().getZoom(), 15, 3000);
            }, 1000);
        }, 1);
    }

    actualizaGeometriaFromRegistro() {
        this.geom_srid = null;
        this.geom = null;
        if (!this.estaVacio(this.registroExterno) && !this.estaVacio(this.registroExterno.geom)) {
            if (this.registroExterno.geom.startsWith('SRID')) {
                this.geom_srid = this.registroExterno.geom.split(';')[0];
                this.geom = this.registroExterno.geom.split(';')[1];
            } else {
                this.geom = this.registroExterno.geom;
            }
        }
    }

    dibujarGeometria() {
        this.vectorSource.clear();
        if (!this.estaVacio(this.geom)) {
            const feature = this.wktFormat.readFeature(this.geom, {
                dataProjection: 'EPSG:4326',
                featureProjection: 'EPSG:4326'
            });
            this.vectorSource.addFeature(feature);
            return feature;
        }
    }

    dibujarGeometriaFromCoordinate(lon, lat) {
        this.geom = this.tipoCapa + '(' + lon + ' ' + lat + ')';
        return this.dibujarGeometria();
    }

    seleccionaItemSearch(event: any) {
        this.mostrarBusqueda = false;
        this.verificarDialogMapa();
        let s = event.data;
        const feature = this.dibujarGeometriaFromCoordinate(s.lon, s.lat);
        this.gosm_ids = s.osm_id;
        this.gosm_type = s.osm_type;
        setTimeout(() => {
            this.centrarMapaFeature(feature);
        }, 1);
    }

    seleccionaCiudad(s) {
        const feature = this.dibujarGeometriaFromCoordinate(s.lon, s.lat);
        this.gosm_ids = s.osm_id;
        this.gosm_type = s.osm_type;
        setTimeout(() => {
            this.centrarMapaFeature(feature);
        }, 1);
    }

    centrarMapaFeature(feature, zoomini = 8, zoomfin = 14, duracion = 3000) {
        if (this.estaVacio(feature)) {
            return;
        }
        const coordinates = feature.getGeometry().getCoordinates();

        this.mapaol.getView().animate({
            center: coordinates,
            duration: duracion
        });
        this.mapaol.getView().animate({
            zoom: zoomini - 1,
            duration: duracion / 2
        }, {
            zoom: zoomfin,
            duration: duracion / 2
        });
        if (this.tipoCapa === 'POINT') {
            this.registroRetorno.coordinate = coordinates;
        }
    }

    geoLocalizarSearch(): void {
        if (this.estaVacio(this.datobusqueda)) {
            return;
        }
        this.servActual = 0;
        this.respGeolocSearch = null;
        let url = this.urlGeolocalizadorSearch;
        url += 'format=json';
        url += '&addressdetails=1';
        url += '&q=' + this.datobusqueda;

        this.ejecutarConsultaGenericaGet(url, null);
    }

    geoLocalizarReverse(): void {
        this.servActual = 1;
        this.respGeolocReverse = null;
        let url = this.urlGeolocalizadorReverse;
        url += 'format=json';
        url += '&addressdetails=1';
        url += '&lon=' + this.registroRetorno.coordinate[0];
        url += '&lat=' + this.registroRetorno.coordinate[1];

        this.ejecutarConsultaGenericaGet(url, null);
    }


    geolocalizarCiudadSeleccionada(pais: string, provincia: string, canton: string, parroquia: string, ciudad: string) {
        this.respGeolocReverse = null;
        this.consultaRegistro = true;

        const busqueda = `${this.quitarParentesis(parroquia)}, ${ciudad},${canton}, ${provincia}, ${pais}`;

        this.servActual = 0;
        this.respGeolocSearch = null;
        let url = this.urlGeolocalizadorSearch;
        url += 'format=json';
        url += '&addressdetails=1';
        url += '&q=' + busqueda;

        this.ejecutarConsultaGenericaGet(url, null);
    }

    crearDatoBusqueda(pais: string, provincia: string, canton: string, parroquia: string, ciudad: string) {
        let parts = [];
        if (this.verificarcampo(parroquia) != null) parts.push(parroquia);
        if (this.verificarcampo(ciudad) != null) parts.push(ciudad);
        if (this.verificarcampo(canton) != null) parts.push(canton);
        if (this.verificarcampo(provincia) != null) parts.push(provincia);
        if (this.verificarcampo(pais) != null) parts.push(pais);

        this.datobusqueda = parts.join(', ');
    }

    verificarcampo(palabra: string): string {
        if (!this.estaVacio(palabra)) {
            if (!this.estaVacio(palabra.trim())) {
                return palabra
            }
        }
        return null;
    }


    verificarDialogMapa() {
        this.dialogmapa = !this.estaVacio(this.respGeolocSearch) && this.mostrarBusqueda;
    }

    quitarParentesis(nombre: string): string {
        return nombre.replace(/\s*\(.*?\)\s*/g, '').trim();
    }


    /*geoLocalizarReverse(): void {
        this.servActual = 1;
        this.respGeolocLookup = null;
        let url = this.urlGeolocalizadorLookup;
        url += 'osm_ids=' + this.gosm_type.charAt(0).toUpperCase() + this.gosm_ids;
        url += '&format=json';
        url += '&addressdetails=1';
        url += '&lon=' + this.registroRetorno.coordinate[0];
        url += '&lat=' + this.registroRetorno.coordinate[1];

        this.ejecutarConsultaGenericaGet(url, null);
    }*/

}
