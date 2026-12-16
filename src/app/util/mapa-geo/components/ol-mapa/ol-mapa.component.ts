import { AfterViewInit, Component, ElementRef, Input, OnInit } from '@angular/core';
import Map from 'ol/Map';
import View from 'ol/View';
import Feature from 'ol/Feature';
import { Circle as CircleStyle, Fill, Stroke, Style, RegularShape } from 'ol/style';
import { OSM, Vector as VectorSource } from 'ol/source';
import { GeoJSON, WKT } from 'ol/format';
import { Tile as TileLayer, Vector as VectorLayer, Group } from 'ol/layer';
import { defaults } from 'ol/control';
import { fromLonLat } from 'ol/proj'
import { Geometry } from 'ol/geom';

export const style_image1 = new RegularShape({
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
});

export const style_geom1 = {
  'Point': new Style({
    image: style_image1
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
    image: style_image1
  }),
  'MultiPolygon': new Style({
    stroke: new Stroke({
      color: 'black',
      width: 1
    }),
    fill: new Fill({
      color: 'rgba(172, 34, 63, 0.8)'
    })
  }),
  'Polygon': new Style({
    stroke: new Stroke({
      color: 'black',
      lineDash: [4],
      width: 2
    }),
    fill: new Fill({
      color: 'rgba(172, 34, 63, 0.8)'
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
    }),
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

@Component({
    selector: 'app-ol-mapa',
    templateUrl: './ol-mapa.component.html',
    styles: [``],
    standalone: false
})
export class OlMapaComponent implements OnInit, AfterViewInit {

  private DEFAULT_HEIGHT = '500px';
  private DEFAULT_WIDTH = '500px';


  @Input() height: string | number = this.DEFAULT_HEIGHT;
  @Input() width: string | number = this.DEFAULT_WIDTH;
  @Input() geojsonObject: any;
  @Input() zoom: number;
  @Input() referenciaCentral: number[];

  private mapEl: HTMLElement;
  private cssUnitsPattern: RegExp = /([A-Za-z%]+)$/;

  private map: Map;


  constructor(private elementRef: ElementRef) { }

  ngOnInit(): void {
    this.mapEl = this.elementRef.nativeElement.querySelector("#map");
    this.setSize();
  }

  iniciarMapa(): void {
    var vectorSource = new VectorSource({
      features: (new GeoJSON()).readFeatures(this.geojsonObject, {
        dataProjection: 'EPSG:4326',
        featureProjection: 'EPSG:3857'
      }) as Feature<Geometry>[]
    });

    var vectorLayer = new VectorLayer({
      source: vectorSource,
      style: this.styleFunction2
    });

    this.map = new Map({
      layers: [
        new TileLayer({
          source: new OSM()
        }),
        vectorLayer
      ],
      target: 'map',
      controls: defaults({
        attributionOptions: /** @type {olx.control.AttributionOptions} */ ({
          collapsible: false
        })
      }),
      view: new View({
        center: fromLonLat(this.referenciaCentral),
        zoom: this.zoom
      })
    });
  }

  ngAfterViewInit(): void {

  }
  /**
   * Definir los pixeles del mapa
   * @param value 
   * @returns 
   */
  coerceCssPixelValue(value: any): string {
    if (value == null) {
      return '';
    }
    return this.cssUnitsPattern.test(value) ? value : `${value}px`;
  }

  private setSize(): void {
    if (this.mapEl) {
      const style = this.mapEl.style;
      style.height = this.coerceCssPixelValue(this.height) || this.DEFAULT_HEIGHT;
      style.width = this.coerceCssPixelValue(this.width) || this.DEFAULT_WIDTH;
    }
  }

  /**
   * Obtener estilos de poligono 
   * @param tipogeometry 
   * @returns 
   */
  styleFunction(tipogeometry: string): Style {
    return style_geom1[tipogeometry];
  };

  /**
   * Obtener estilos de poligono 
   * @param feature 
   * @returns 
   */
  styleFunction2(feature: Feature<any>): Style {
    return style_geom1[feature.getGeometry().getType()];
  };

  /**
   * 
   * Agregar Layers de tipo source GeoJson(1)--JSON , WKT(2)- Arreglo de WKT
   * @param tipo 
   * @param lista -- array de string o array de json
   */
  agregarLayers(tipo: number, lista: any): void {
    switch (tipo) {
      case 1:
        const vectorSource = new VectorSource({
          format: new GeoJSON(),
          features: (new GeoJSON()).readFeatures(this.mapeoGeoJson(lista), {
            dataProjection: 'EPSG:4326',
            featureProjection: 'EPSG:3857'
          }
          ) as Feature<Geometry>[]
        });

        const vectorLayer = new VectorLayer({
          source: vectorSource,
          style: this.styleFunction2
        });
        this.map.addLayer(vectorLayer);
        break;

      default:
        lista.forEach(element => {
          const vectorSource2 = new VectorSource({
            features: (new WKT()).readFeatures(element, {
              dataProjection: 'EPSG:4326',
              featureProjection: 'EPSG:3857',
            })
          });

          const vector = new VectorLayer({
            source: vectorSource2,
            style: this.styleFunction2
          });

          this.map.addLayer(vector);
        });
        break;
    }
  };

  agregarLayerWKT(wkt: string, style: Style): void {
    const vectorSource = new VectorSource({
      features: (new WKT()).readFeatures(wkt, {
        dataProjection: 'EPSG:4326',
        featureProjection: 'EPSG:3857',
      })
    });

    const vector = new VectorLayer({
      source: vectorSource,
      style: style == null ? this.styleFunction2 : style
    });

    this.map.addLayer(vector);
  }
  agregarLayerGeoJson(json, style: Style): void {
    const vectorSource = new VectorSource({
      features: (new GeoJSON()).readFeatures(json, {
        dataProjection: 'EPSG:4326',
        featureProjection: 'EPSG:3857'
      }) as Feature<Geometry>[]
    });

    const vectorLayer = new VectorLayer({
      source: vectorSource,
      style: style
    });
    this.map.addLayer(vectorLayer);
  }


  mapeoGeoJson(lista) {
    var geoJson = {
      "type": "FeatureCollection",
      "features": []
    };
    geoJson['features'] = lista == null ? [] : lista;
    return geoJson;
  }
}