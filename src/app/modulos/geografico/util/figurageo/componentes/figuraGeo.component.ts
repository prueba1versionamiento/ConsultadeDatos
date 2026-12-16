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

@Component({
  selector: 'app-fig-geo',
  templateUrl: 'figuraGeo.html',
  standalone: false
})
export class FiguraGeoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('mapfigurageo', { static: false })
  mapa: ElementRef;

  @Input()
  public idmapa: string = null;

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

  vectorSource: VectorSource<Feature<Geometry>> = null;

  wktFormat = new WKT();

  mapaol: any = null;

  dialogmapa = false;

  geom: string = null;

  geom_srid: string = null;


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'LOVMAPA', false, false);
  }

  ngOnInit() {
    this.formFiltrosBase = this.formFiltros;
    this.componentehijo = this;
    // En los lov va 0 para no grabar log de transaccion.
    this.rqConsulta.grabarlog = '0';
  }

  ngAfterViewInit() {

  }

  iniciarMapa() {
    if (this.estaVacio(this.mapaol) || this.mapaol.disposed_) {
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
            width: 1
          }),
          fill: new Fill({
            color: 'rgba(0, 0, 255, 0.3)'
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

      this.mapaol = new Map({
        layers: [raster, vector],
        target: 'mapfigurageo',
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
        }),
      });

      this.mapaol.on('click', (evt) => {

      });

      this.mapaol.on('movestart', (evt) => {
        // this.mostrarBusqueda = false;
      });

      this.mapaol.on('moveend', (evt) => {
      });
    }
  }

  consultar() {

  }

  public postQueryGenerico(resp: any) {

  }

  cerrarMapa() {
    this.mapaol.dispose();
    this.mapaol = null;
  }

  dibujarElementos() {
    setTimeout(() => {
      this.iniciarMapa();
      this.actualizaGeometriaFromRegistro();
      const feature = this.dibujarGeometria();
      this.centrarMapaFeature(feature, this.mapaol.getView().getZoom(), 19, 1000);
    }, 1);
  }

  actualizaGeometriaFromRegistro() {
    this.geom_srid = this.sridSource;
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
      this.vectorSource.refresh();
      return feature;
    }
  }

  dibujarGeometriaFromCoordinate(lon, lat) {
    this.geom = this.tipoCapa + '(' + lon + ' ' + lat + ')';
    return this.dibujarGeometria();
  }

  centrarMapaFeature(feature, zoomini = 8, zoomfin = 14, duracion = 3000) {
    if (this.estaVacio(feature)) {
      return;
    }
    const coordinates = feature.getGeometry().getFirstCoordinate();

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
  }

}
