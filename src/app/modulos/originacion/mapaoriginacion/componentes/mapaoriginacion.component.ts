import { Component, OnInit, AfterViewInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { OlMapaComponent } from "@cima/util/mapa-geo/components/ol-mapa/ol-mapa.component";
import { GeoLocationService } from "../services/location-service.service";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { Consulta } from "@cima/libreria/servicios/cima-lib-dto.component";
import { MapaGeoModule } from '@cima/util/mapa-geo/mapa-geo.module';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-mapa-originacion',
    templateUrl: 'mapaoriginacion.html',
    standalone: true,
    imports: [SharedModule, MapaGeoModule],
})
export class MapaOriginacionComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('mapa') mapa: OlMapaComponent;

    displayResponsive: boolean = false;

    geojson: any = {
        "type": "FeatureCollection",
        "features": []
    };

    referenciaLocal: number[];

    expression: boolean;

    constructor(router: Router, appService: AppService, private readonly locationService: GeoLocationService) {
        super(router, appService, 'ToArea', 'MAPAORIGINACION', false);
        this.componentehijo = this;
    }

    ngOnInit(): void {
        super.init();
        this.obtenerCoordenadas();
        this.expression = true;
    }

    ngAfterViewInit(): void {

    }

    private obtenerCoordenadas() {
        this.locationService.getPosition()
            .then(resp => {
                this.rqMantenimiento.latitud = resp.latitude;
                this.rqMantenimiento.longitud = resp.longitude;
                this.referenciaLocal = [resp.longitude, resp.latitude];
                this.consultar();
            })
            .catch(err => {
                this.displayResponsive = true;
                this.expression = false;
            });
    }

    public consultar() {
        this.rqConsulta.CODIGOCONSULTA = 'MAPAORIGINACION';
        //this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', {}, {});
        consulta.cantidad = 100;
        this.addConsulta(consulta);
        return consulta;
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        let listageoreferencias: any[] = [];
        let wkt2 = 'POLYGON ((-78.14420700073242 0.3652929354040575, -78.14163208007812 0.34761215581383587, -78.11845779418945 0.3338794885455137, -78.1021499633789 0.34761215581383587, -78.10867309570312 0.3654645932905488, -78.12103271484375 0.3855485429542381, -78.14420700073242 0.3652929354040575))';
        if ('GEOCOORDENADAS' in resp) {
            listageoreferencias = resp.GEOCOORDENADAS;
        }
        listageoreferencias.push(wkt2);
        this.mapa.iniciarMapa();
        const feature = {
            type: "Feature",
            geometry:
            {
                type: "Point",
                coordinates: this.referenciaLocal
            },
            properties: {

            }
        };

        this.geojson.features.push(feature);

        this.mapa.agregarLayers(2, listageoreferencias);
        this.mapa.agregarLayers(1, this.geojson.features);
    }
}