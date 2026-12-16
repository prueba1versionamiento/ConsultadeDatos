import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperCarteraComponent } from '@cima/modulos/cartera/lov/oper/componentes/lov.operCartera.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-desembolso',
    templateUrl: 'desembolso.html',
    standalone: true,
    imports: [SharedModule, LovOperCarteraComponent],
})
export class DesembolsoComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperCarteraComponent, { static: false })
    private lovOperacion: LovOperCarteraComponent;

    consultaRubros = true;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'DtoRubro', 'RUBROS', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros);
    }

    // Inicia CONSULTA *********************

    consultar() {
        this.rqConsulta.mdatos.CODIGOCONSULTA = 'RUBROSTRANSACCION';
        super.consultar();
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (this.consultaRubros) {
            super.postQueryEntityBean(resp);
        } else {
            const objresp = resp['VISTA'];
            if (objresp !== undefined) {
                this.mcampos.npersona = objresp.nombre;
            }
        }
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.estaVacio(this.mcampos.coperacion)) {
            this.mostrarMensajeError('NÚMERO DE CUENTA (OPERACIÓN) REQUERIDA');
            return;
        }
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.coperacion = this.mcampos.coperacion;
        this.crearDtoMantenimiento();
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1, true);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionCartera(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.coperacion = resp.OPERACION[0].coperacion;
        this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
        this.consultarDatosOperacion();
    }

    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacionCartera(): void {
        this.lovOperacion.mfiltros.cestatus = 'APR';
        this.lovOperacion.showDialogPersona();
    }

    /**Retorno de lov de operacion de cartera. */
    fijarLovOperacionCarteraSelec(reg: any): void {
        this.mcampos.coperacion = reg.registro.coperacion;
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.consultarDatosOperacion();
    }

    public consultarDatosOperacion() {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'SALDODESEMBOLSOCAJA';
        rqConsulta.coperacion = this.mcampos.coperacion;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.mcampos.efectivo = resp.SALDODESEMBOLSO[0]['efectivo'];
                    this.mcampos.cheques = resp.SALDODESEMBOLSO[0]['cheques'];
                    this.mcampos.credito = resp.SALDODESEMBOLSO[0]['credito'];

                    // fija valores en rubros
                    this.lregistros[0].monto = this.mcampos.efectivo;
                    this.lregistros[1].monto = this.mcampos.cheques;
                    this.actualizarMonto();
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    private actualizarMonto() {
        this.rqMantenimiento.monto = 0;
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                this.rqMantenimiento.monto = this.rqMantenimiento.monto + this.lregistros[i].monto;
            }
        }
        return this.rqMantenimiento.monto;
    }
}
