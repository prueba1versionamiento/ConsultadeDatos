import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ImprimirComponent } from '@cima/util/componentes/imprimircaja/componentes/imprimir.component';
import { LovOperCarteraComponent } from '@cima/modulos/cartera/lov/oper/componentes/lov.operCartera.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-imp-recibo-prestamos',
    templateUrl: '_reciboPrestamos.html',
    standalone: true,
    imports: [SharedModule, ImprimirComponent, LovOperCarteraComponent]
})
export class ReciboPrestamosComponent extends BaseComponent implements OnInit {

    @ViewChild(LovOperCarteraComponent, { static: false })
    lovOperacion: LovOperCarteraComponent;

    @ViewChild(ImprimirComponent, { static: false })
    private imprimir: ImprimirComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TcarOperacionTransaccion', 'MOVIMIENTO', false, true);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();

        this.mcampos.camposfecha.finicio = this.fechaactual;
        this.mcampos.camposfecha.ffin = this.fechaactual;
    }

    crearNuevo() {
        // No existe para el padre
    }

    consultar() {
        if (this.estaVacio(this.mfiltros.pk_coperacion)) {
            super.mostrarMensajeError('NÚMERO DE OPERACIÓN REQUERIDA');
            return;
        }
        this.rqConsulta.CODIGOCONSULTA = 'REVERSOCARTERA';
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
    public manejarDatosLovOperacionCartera(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mfiltros.pk_coperacion = resp.OPERACION[0].coperacion;
        this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;

        this.consultar();
    }

    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacionCartera(): void {
        this.lovOperacion.showDialogPersona();
    }


    /**Retorno de lov de operaciones. */
    fijarLovOperacionCarteraSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.pk_coperacion = reg.registro.coperacion;
            this.mcampos.cmoneda = reg.registro.cmoneda;

            this.consultar();
        }
    }

    public imprimirReciboCaja(reg): void {
        const metadataMantenimiento: any = new Object();
        metadataMantenimiento.cmodulo = 7;
        metadataMantenimiento.ctransaccion = 49;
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
        if (reg.ctransaccion == 1 || reg.ctransaccion == 2 || reg.ctransaccion == 5 || reg.ctransaccion == 7 || reg.ctransaccion == 8 || reg.ctransaccion == 11 || reg.ctransaccion == 17 || reg.ctransaccion == 18 || reg.ctransaccion == 44) {
            return true;
        } else {
            return false;
        }
    }
}
