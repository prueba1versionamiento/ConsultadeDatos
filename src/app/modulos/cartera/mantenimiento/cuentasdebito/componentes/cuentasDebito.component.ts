import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { LovOperCarteraComponent } from '@cima/modulos/cartera/lov/oper/componentes/lov.operCartera.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-cuentas-deb',
    templateUrl: 'cuentasDebito.html',
    standalone: true,
    imports: [SharedModule, LovOperCarteraComponent, LovOperVistaComponent],
})
export class CuentasDebitoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperCarteraComponent, { static: false })
    private lovOperacion: LovOperCarteraComponent;

    @ViewChild(LovOperVistaComponent, { static: false })
    private lovOperacionVista: LovOperVistaComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TcarOperacionDebitos', 'CUENTASDEB', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
        this.lovOperacionVista.buscarporcuenta = false;
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.pk.coperacion = this.mcampos.coperacion;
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

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.secuencia', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.cantidad = 50;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltrosigual.pk_coperacion = this.mcampos.coperacion;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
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
        this.mcampos.cpersona = resp.OPERACION[0].cpersona;
        this.mcampos.coperacion = resp.OPERACION[0].coperacion;
        this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
        this.consultar();
    }

    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacionCartera(): void {
        this.lovOperacion.mfiltrosesp.cestatus = 'in (\'VIG\',\'VEN\',\'CAS\')';
        this.lovOperacion.showDialogPersona();
    }

    /**Retorno de lov de operacion de cartera. */
    fijarLovOperacionCarteraSelec(reg: any): void {
        this.mcampos.coperacion = reg.registro.coperacion;
        this.mcampos.cpersona = reg.registro.mcampos.cpersona;
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.consultar();
    }


    /**
 * La consulta se ejecuta en lov de operaciones vista.
 */
    public manejarDatosLovOperacionVista(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.registro.coperacionvista = resp.OPERACION.coperacionvista;
        this.mcampos.cmonedavista = resp.OPERACION.cmoneda;
        // this.valorpagar.nativeElement.focus();
    }

    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacionVista(): void {
        this.lovOperacionVista.rqConsulta.permitedebitoscreditos = '1';
        this.lovOperacionVista.mfiltrosigual.cestatus = 'ACT';
        this.lovOperacionVista.mfiltrosigual.cpersona = this.mcampos.cpersona;
        this.lovOperacionVista.consultar();
        this.lovOperacionVista.mostrarDialogoPerona = false;
        this.lovOperacionVista.showDialog();
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovOperacionVistaSelec(reg: any): void {
        this.registro.coperacionvista = reg.registro.coperacion;
        this.mcampos.cmonedavista = reg.registro.cmoneda;
        // para que se pinte en el lov de cunetas vista ya que no se selecciona peronas.
        this.lovOperacionVista.mcampos.cpersona = this.mcampos.cpersona;
        this.lovOperacionVista.mcampos.npersona = this.lovOperacion.mcampos.npersona;
        this.lovOperacionVista.mcampos.tipoidentificacion = this.lovOperacion.mcampos.tipoidentificacion;
        this.lovOperacionVista.mcampos.identificacion = this.lovOperacion.mcampos.identificacion;
        // fina datos para lov

    }

}
