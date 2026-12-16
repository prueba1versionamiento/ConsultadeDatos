import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ImprimirComponent } from '@cima/util/componentes/imprimircaja/componentes/imprimir.component';
import { LovOperPlazoComponent } from '@cima/modulos/plazo/lov/oper/componentes/lov.operPlazo.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-imp-recibo-plazo',
    templateUrl: '_reciboPlazo.html',
    standalone: true,
    imports: [SharedModule, ImprimirComponent, LovOperPlazoComponent]
})
export class ReciboPlazoComponent extends BaseComponent implements OnInit {

    @ViewChild(LovOperPlazoComponent, { static: false })
    lovOperacion: LovOperPlazoComponent;

    @ViewChild(ImprimirComponent, { static: false })
    private imprimir: ImprimirComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TplaOperacionTransaccion', 'MOVIMIENTO', false, true);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();

        this.mcampos.camposfecha.finicio = this.fechaactual;
        this.mcampos.camposfecha.ffin = this.fechaactual;
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        // No existe para el padre
    }

    consultar() {
        if (this.mfiltros.pk_coperacion === undefined) {
            super.mostrarMensajeError('NÚMERO DE OPERACIÓN REQUERIDA');
            return;
        }
        this.rqConsulta.CODIGOCONSULTA = 'REVERSOPLAZO';
        this.rqConsulta.finicio = super.fechaToInteger(this.mcampos.camposfecha.finicio);
        this.rqConsulta.ffin = super.fechaToInteger(this.mcampos.camposfecha.ffin);

        const consulta = super.crearConsulta(this.entityBean, 'Y', 'freal', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TgenTransaccion', 'nombre', 'ntransaccion', 'i.pk.ctransaccion = t.ctransaccion and i.pk.cmodulo = t.cmodulo');
        consulta.setCantidad(50);
        this.addConsulta(consulta);
        super.consultar();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    grabar(): void {

    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionPlazo(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.coperacion = resp.OPERACION[0].coperacion;
        this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
        this.mfiltros.pk_coperacion = this.mcampos.coperacion;
    }

    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacionPlazo(): void {
        this.lovOperacion.showDialogPersona();
    }

    /**Retorno de lov de operacion. */
    fijarLovOperacionPlazoSelec(reg: any): void {
        this.limpiarMensajes();
        this.mfiltros.pk_coperacion = reg.registro.coperacion;
        this.mcampos.coperacion = reg.registro.coperacion;
        this.mcampos.cmoneda = reg.registro.cmoneda;
    }

    public imprimirReciboCaja(reg): void {
        const metadataMantenimiento: any = new Object();
        metadataMantenimiento.cmodulo = 6;
        metadataMantenimiento.ctransaccion = 41;
        metadataMantenimiento.coperacion = reg.pk.coperacion;
        metadataMantenimiento.msgimpresion = reg.pk.mensaje;

        this.appService.dtoServicios.ejecutarRestMantenimiento(metadataMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
            resp => {
                this.appService.dtoServicios.llenarMensaje(null, resp, { muestraexito: true });
                this.imprimir.ejecutar(resp, true);
                this.imprimir.mostraraccionesimp = false;
            },
            error => {
                this.appService.dtoServicios.manejoError(null, error);
            }
        );
    }

    muestrarImpRecibo(reg) {
        if (reg.ctransaccion == 1) {
            return true;
        } else {
            return false;
        }
    }
}
