import { Component, OnInit, Output, Input, EventEmitter, ViewChild, AfterViewInit, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';

import Map from 'ol/Map.js';
import View from 'ol/View.js';
import { Tile as TileLayer, Vector as VectorLayer, Group } from 'ol/layer.js';
import { OSM, Vector as VectorSource } from 'ol/source.js';
import { TileWMS, ImageWMS, Image } from 'ol/source.js';
import { defaults as defaultControls } from 'ol/control.js';
import LayerSwitcher from 'ol-layerswitcher';

@Component({
    selector: 'app-mapa',
    templateUrl: 'mapa.html',
    standalone: false
})
export class MapaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @Output()
    evOnLoadMapa = new EventEmitter();

    @Output()
    evPostQuery = new EventEmitter();

    @ViewChild('mapa', { static: false })
    mapa: ElementRef;

    idmapa = null;

    mapaol: Map = null;

    dialogmapa = false;

    sridSource: string = null;

    paramVista: any = {};


    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'MAPA', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        setTimeout(() => {
            this.iniciarMapa();
        }, 500);
    }

    ngAfterViewInit() {
    }

    iniciarMapa() {
        if (this.estaVacio(this.mapaol)) {
            const grupoBase = new Group({
                properties: [{ title: 'Mapas Base' }],
                layers: [
                    new TileLayer({
                        properties: [{ title: 'OSM' }],
                        source: new OSM()
                    })
                ]
            });

            this.mapaol = new Map({
                layers: [grupoBase],
                target: '' + this.idmapa,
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
            const layerSwitcher = new LayerSwitcher();
            this.mapaol.addControl(layerSwitcher);

            this.mapaol.on('singleclick', (evt) => {
                const view = this.mapaol.getView();
                const viewResolution = view.getResolution();
                const toplayer = this.getTopLaper();
                if (toplayer != null) {
                    const source = toplayer.getSource();
                    const url = source.getGetFeatureInfoUrl(
                        evt.coordinate, viewResolution, view.getProjection(),
                        { 'INFO_FORMAT': 'application/json', 'FEATURE_COUNT': 10 }
                    );
                    if (url) {
                        this.ejecutarConsultaGenericaGet(url, null, true);
                    }
                }
            });

            this.mapaol.on('movestart', (evt) => {
                // this.mostrarBusqueda = false;
            });

            this.mapaol.on('moveend', (evt) => {
            });
            this.onLoadMapa();
        }
    }

    consultar() {

    }

    getTopLaper() {
        let layer = null;
        const layers = this.mapaol.getLayerGroup().getLayersArray();
        for (const i in layers) {
            if (layers.hasOwnProperty(i)) {
                const item = layers[i];
                if (item.getVisible()) {
                    layer = item;
                }
            }
        }
        return layer;
    }

    public actualizaParametros(layer) {
        const params: any = {};
        let viewparams = '';
        for (const prop in this.paramVista) {
            if (this.paramVista.hasOwnProperty(prop)) {
                const value = this.paramVista[prop];
                if (!this.estaVacio(value)) {
                    viewparams += prop + ':' + value + ';';
                }
            }
        }

        params.viewparams = viewparams;
        layer.getSource().updateParams(params);
    }

    public onLoadMapa() {
        this.evOnLoadMapa.emit({});
    }

    public postQueryGenerico(resp: any) {
        this.evPostQuery.emit({ resp: resp });
    }

    cerrarMapa() {
        this.mapaol.dispose();
        this.mapaol = null;
    }
}
