import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';

@Component({
    selector: 'app-man-ahorro-programado',
    templateUrl: 'manAhorroProgramado.html',
    standalone: true,
    imports: [
        SharedModule,
        LovOperVistaComponent
    ]
})
export class ManAhorroProgramandoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    public lovPersonas: LovPersonasComponent;

    @ViewChild(LovOperVistaComponent, { static: false })
    lovOperacion: LovOperVistaComponent;

    public lformapago: SelectItem[] = [];

    public ltipocuenta: SelectItem[] = [];

    private coperacionVistaAux: any;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TvisOperacionAcumulacion', 'MANAHORROPROGRAMADO', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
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
        const consulta = super.crearConsulta(this.entityBean, 'Y', 'pk', this.mfiltros, null);
        consulta.cantidad = 50;
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        if (this.estaVacio(resp.MANAHORROPROGRAMADO)) {
            this.mostrarMensajeError("LA CUENTA FUÉ CREADA EN UN PROCESO DE CRÉDITOS");
            return;
        }
        this.lregistros = resp.MANAHORROPROGRAMADO;
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }

    /**Muestra lov de operaciones */
    mostrarLovOperacionVista(): void {
        this.mcampos.esVista = false;
        this.lovOperacion.mfiltrosesp.cestatus = 'in (\'ACT\')';
        this.lovOperacion.showDialogPersona();
    }

    /**Retorno de lov de operaciones. */
    fijarLovOperacionVistaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            const coperacion = reg.registro.coperacion;
            if (reg.registro.cp === 2) {
                this.lovOperacion.mcampos.coperacionvista = coperacion;
                this.mfiltros.pk = coperacion;
                this.consultar();
            } else if (reg.registro.cp === 1) {
                this.registro.coperaciondebitoopagao = coperacion;
                this.lovOperacion.mcampos.coperacionvista = this.coperacionVistaAux;
            }
        }
    }

    showOperacionesVista() {
        this.mcampos.esVista = true;
        this.coperacionVistaAux = this.lovOperacion.mcampos.coperacionvista;
        this.lovOperacion.mfiltrosesp.cestatus = 'in (\'ACT\')';
        this.lovOperacion.consultar();
        this.lovOperacion.showDialog();
    }
}