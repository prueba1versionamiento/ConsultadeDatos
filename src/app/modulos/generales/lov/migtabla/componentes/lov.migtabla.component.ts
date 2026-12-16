import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { NgForm } from '@angular/forms';
import { ConfigService } from '@cima/util/servicios/urlsdinamicas/config.service';
import { ConsultaGenericaService } from '@cima/util/servicios/consultagenerica/consultaGenerica.service';
import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-lov-migtabla',
    templateUrl: 'lov.migtabla.html',
    standalone: true,
    imports: [SharedModule, AutofocusDirective]
})
export class LovMigTablaComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @Output() eventoLov = new EventEmitter();

    displayLov = false;

    tablasSeleccionadas: any;

    /* objeto para controlar los elemento de la consulta de offline*/
    private rqOffline: any = { 'mdatos': {}, cantidad: 0, pagina: 0 };

    constructor(router: Router, appService: AppService, private configService: ConfigService, private readonly consultaGenericaService: ConsultaGenericaService) {
        super(router, appService, 'ABSTRACT', 'LOVENTIDAD', false, true);
    }

    ngOnInit() {
        super.initLov(this.formFiltros);
        this.componentehijo = this;
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = '0';
    }

    consultar() {
        this.rqOffline.cmes = this.mcampos.cmes;
        this.rqOffline.pk = this.mcampos?.pk;
        this.rqOffline.foffline = this.mcampos?.foffline ? this.fechaToInteger(this.mcampos.foffline) : null;
        this.rqOffline.cantidad = 100;

        this.consultaGenericaService.consultaOffile(this.componentehijo, { baseurl: this.configService.getUrl('zima_offline_api') + '/migracion/tablas' });
    }

    public crearDtoConsulta() {
        return null;
    }

    public postQuery(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }

        this.lregistros = resp?.TABLAS;
    }

    actualizar() {
        // Emitir una copia del array para evitar la referencia original
        this.eventoLov.emit({ registro: [...this.tablasSeleccionadas] });

        //limpiaos las selecciones del usuario.
        this.tablasSeleccionadas = null;

        // para oculatar el dialogo.
        this.displayLov = false;
    }

    showDialog() {
        this.displayLov = true;
    }

    public consultarAnterior() {
        this.consultaGenericaService.consultaOfflineAnterior(this.componentehijo, { baseurl: this.configService.getUrl('zima_offline_api') + '/migracion/tablas' });
    }

    public consultarSiguiente() {
        this.consultaGenericaService.consultaOfflineSiguiente(this.componentehijo, { baseurl: this.configService.getUrl('zima_offline_api') + '/migracion/tablas' });
    }

    ejecutaSeleccionFecha(event: any) {
        this.consultar();
    }

}
