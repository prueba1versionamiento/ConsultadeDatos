import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { ImprimirComponent } from '@cima/util/componentes/imprimircaja/componentes/imprimir.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-imp-recibo-vista',
    templateUrl: '_reciboVista.html',
    standalone: true,
    imports: [SharedModule, LovOperVistaComponent, ImprimirComponent]
})
export class ReciboVistaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperVistaComponent, { static: true })
    private lovOperacionVista: LovOperVistaComponent;

    @ViewChild(ImprimirComponent, { static: false })
    private imprimir: ImprimirComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'MOVIMIENTO', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);

        this.mcampos.camposfecha.finicio = this.fechaactual;
        this.mcampos.camposfecha.ffin = this.fechaactual;
    }

    ngAfterViewInit() {
    }

    consultar() {
        if (this.mcampos.coperacionvista === undefined) {
            super.mostrarMensajeError('NÚMERO DE OPERACIÓN REQUERIDA');
            return;
        }
        if (this.mcampos.camposfecha.finicio === undefined) {
            super.mostrarMensajeError('FECHA INICIO DE CONSULTA DE MOVIMIENTOS REQUERIDA');
            return;
        }

        this.rqConsulta.CODIGOCONSULTA = 'MOVIMIENTOVISTA';
        this.rqConsulta.coperacion = this.mcampos.coperacionvista;
        this.rqConsulta.finicio = super.fechaToInteger(this.mcampos.camposfecha.finicio);
        this.rqConsulta.ffin = super.fechaToInteger(this.mcampos.camposfecha.ffin);

        const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp);
        consulta.setCantidad(50);
        this.addConsulta(consulta);
        super.consultar();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    grabar(): void {
    }

    public manejarDatosLovOperacionVista(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.coperacionvista = resp.OPERACION.coperacionvista;
        this.mcampos.nombre = resp.OPERACION.n_persona;
        this.mcampos.cpersona = resp.OPERACION.cpersona;
        this.mcampos.identificacion = resp.OPERACION.identificacion;
        this.mcampos.cmoneda = resp.OPERACION.cmoneda;
        this.mcampos.ntipoprod = resp.OPERACION.ntipoprod;
        this.consultar();
    }

    mostrarLovOperacionVista(): void {
        this.lovOperacionVista.showDialogPersona();
    }

    fijarLovOperacionVistaSelec(reg: any): void {
        this.mcampos = reg.registro.mcampos;
        this.mcampos.cpersona = reg.registro.mcampos.cpersona;
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.mcampos.coperacionvista = reg.registro.coperacion;
        this.mcampos.tipoidentificacion = reg.registro.mcampos.tipoidentificacion;

        this.rqMantenimiento.cmoneda = reg.registro.cmoneda;
        this.rqMantenimiento.coperacion = reg.registro.coperacion;
    }

    public imprimirReciboCaja(reg): void {
        const metadataMantenimiento: any = new Object();
        metadataMantenimiento.cmodulo = 5;
        metadataMantenimiento.ctransaccion = 40;
        metadataMantenimiento.coperacion = reg.cope;
        metadataMantenimiento.msgimpresion = reg.msg;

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
        if (reg.t == 1 || reg.t == 3 || reg.t == 4 || reg.t == 5 || reg.t == 8 || reg.t == 22 || reg.t == 25 || reg.t == 26 || reg.t == 36 || reg.t == 700) {
            return true;
        } else {
            return false;
        }
    }
}
