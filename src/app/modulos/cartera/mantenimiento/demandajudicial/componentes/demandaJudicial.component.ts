import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperCarteraComponent } from '@cima/modulos/cartera/lov/oper/componentes/lov.operCartera.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-demanda',
    templateUrl: 'demandaJudicial.html',
    standalone: true,
    imports: [SharedModule, LovOperCarteraComponent, LovUsuariosComponent],
})
export class DemandaJudicialComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperCarteraComponent, { static: false })
    private lovOperacion: LovOperCarteraComponent;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    public lestadoprocesal: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'DEMANDA', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.mcampos.fpresentaciondemanda = this.integerToDate(parseInt(this.appService.dtoServicios.mradicacion['fcontable']));
        this.mcampos.fproceso = this.integerToDate(parseInt(this.appService.dtoServicios.mradicacion['fcontable']));
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaClaseCred = super.crearConsulta("TgenCatalogoDetalle", "Y", "t.nombre", { pk_ccatalogo: 9445 }, {});
        consultaClaseCred.cantidad = 1000;
        this.addConsultaCatalogos("ESTADOSPROCESALES", consultaClaseCred, this.lestadoprocesal, super.llenaListaCatalogo, "pk.cdetalle");

        this.ejecutarConsultaCatalogos();
    }

    consultar() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
    }

    grabar(): void {
        if (this.tran === 35 && this.estaVacio(this.rqMantenimiento.comentario)) {
            this.mostrarMensajeError('INGRESE COMENTARIO DEL CASTIGO');
            return;
        }
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        this.rqMantenimiento.coperacion = this.mcampos.coperacion;
        this.rqMantenimiento.fpresentaciondemanda = !this.estaVacio(this.mcampos.fpresentaciondemanda) ? (this.fechaToInteger(this.mcampos.fpresentaciondemanda)) : null;
        this.rqMantenimiento.fprocesojudicial = !this.estaVacio(this.mcampos.fproceso) ? (this.fechaToInteger(this.mcampos.fproceso)) : null;
        this.obtenerNombreProcesal();
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    validaGrabar() {
        return super.validaFiltrosConsulta();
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
        this.consultar();
    }

    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacionCartera(): void {
        this.lovOperacion.mfiltrosesp.cestatus = 'in (\'VIG\',\'VEN\')';
        this.lovOperacion.showDialogPersona();
    }

    /**Retorno de lov de operacion. */
    fijarLovOperacionCarteraSelec(reg: any): void {
        this.limpiarMensajes();
        this.mcampos.coperacion = reg.registro.coperacion;
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.consultar();
    }

    mostrarLovUsuarios(): void {
        this.lovUsuarios.showDialog();
    }

    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.rqMantenimiento.cpersonaabogado = reg.registro.mdatos.cpersona;
            this.mcampos.cusuario = reg.registro.mdatos.cusuario;
            this.mcampos.npersona = reg.registro.mdatos.npersona;
        }
    }

    obtenerNombreProcesal() {
        for (const i in this.lestadoprocesal) {
            if (this.lestadoprocesal.hasOwnProperty(i)) {
                const reg: any = this.lestadoprocesal[i];
                if (reg !== undefined && reg.value !== '' && reg.value !== null && reg.value == this.mcampos.estadojudicial) {
                    this.rqMantenimiento.ccatalogodetalleestadojudicial = reg.value;
                    this.rqMantenimiento.estadojudicial = reg.label;
                    break;
                }
            }
        }
    }
}
