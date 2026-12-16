import { Component, Input, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-lov-oper-inventario',
    templateUrl: 'lov.operInventario.html',
    standalone: true,
    imports: [SharedModule]
})
export class LovOperInventarioComponent extends BaseComponent implements OnInit {

    @ViewChild('lovper', { static: false })
    public lovPersonas: LovPersonasComponent;

    @Input()
    componentePadre: BaseComponent;

    @Input()
    esrequerido: boolean = true;

    @Output() eventoOperInventario = new EventEmitter();
    displayLov = false;

    public mostarPersona = true;

    /**true, muestra datos de operacion y persona, false la pagina que utiliza el lov presenta los campos. */
    public mostrardatos = true;

    constructor(router: Router, appService: AppService, public alertService: AlertService) {
        super(router, appService, 'TinvOperacion', 'LOVOPERACIONINVENTARIO', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.initLov();
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = '0';
    }

    ngAfterViewInit(): void {
    }

    consultar() {
        this.rqConsulta.CODIGOCONSULTA = 'LOVOPERACIONINVENTARIO';
        this.crearDtoConsulta();
        const consulta: Consulta = this.getConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.setCantidad(15);
        this.addConsulta(consulta);
        return consulta;
    }

    public getConsulta(): Consulta {
        const consulta = super.getConsulta(this.alias);
        consulta.addFiltroCondicion('pk', this.mfiltros.pk, '=');
        return consulta;
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    private fijarFiltrosConsulta() {
    }

    seleccionaRegistro(evento: any) {
        this.eventoOperInventario.emit({ registro: evento.data });
        this.mcampos.coperacioninventario = evento.data.coperacion;
        this.mcampos.cmoneda = evento.data.cmoneda;
        this.mcampos.nombre = evento.data.nombre;
        //   if (!this.mostarPersona) {
        //     this.mcampos.cpersona = evento.data.cpersona;
        //     this.mcampos.npersona = evento.data.npersona;
        //     this.mcampos.identificacion = evento.data.identificacion;
        //   }
        // para ocultar el dialogo.
        this.displayLov = false;

        // mensajes de alerta.
        if (!this.estaVacio(evento.data.alertacliente)) {
            this.alertService.mostrarAlerta(this.construirComentarios(evento.data.alertacliente), true);
        }

    }

    /**Muestra lov de operaciones de obligaciones financieras. */
    showDialog() {
        this.displayLov = true;
    }

    public consultarDatosOperacionInventario() {
        super.limpiarMensajes();
        this.mcampos.nombre = null;
        this.mcampos.cpersona = null;
        this.mcampos.cmoneda = null;

        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'CONSULTAOPERACIONINVENTARIO';
        rqConsulta.coperacion = this.mcampos.coperacioninventario;
        rqConsulta.grabarlog = '0';
        rqConsulta.cestatus = (this.estaVacio(this.mfiltros.cestatus)) ? '' : this.mfiltros.cestatus;
        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.msgs = [];
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }

                    if (resp.OPERACION.length == 0) {
                        return this.mostrarMensajeError('OPERACION NO ENCONTRADA');
                    }

                    resp.OPERACION[0].coperacion = this.mcampos.coperacioninventario;
                    this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;

                    this.componentePadre.manejarDatosLovOperacionPlazo(resp);
                    if (!this.estaVacio(resp.OPERACION[0].alertacliente)) {
                        this.alertService.mostrarAlerta(this.construirComentarios(resp.OPERACION[0].alertacliente), true);
                    }
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    construirComentarios(lcomentarios) {
        let mensaje = '';
        if (this.estaVacio(lcomentarios)) {
            return mensaje;
        }
        for (const msg of lcomentarios) {
            mensaje = mensaje + '<div class="card">' + msg + '</div>';
        }
        return mensaje;
    }

}
