import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { LovPersonasComponent } from '../../lov/personas/componentes/lov.personas.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-indicios-fatca',
    templateUrl: 'indiciosFatca.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent]
})
export class IndiciosFatcaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: true })
    private lovPersonas: LovPersonasComponent;

    public lestatusTotal: any[] = [];

    public lestatus: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService, public alertService: AlertService) {
        super(router, appService, 'TperPersonaDetalle', 'DETALLE', true, true);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
    }

    ngAfterViewInit() {
        this.consultarCatalogos();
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
        const consulta = super.crearConsulta(this.entityBean, 'N', 't.nombre', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        // consulta.addSubquery('TperActividadEconomica', 'nombre', 'nactividadpersona', 'i.pk = t.cactividad');
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.actualizar();
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        this.rqMantenimiento.cpersona = this.mcampos.cpersona;
        this.rqMantenimiento.numerosegurosocial = this.registro.codigotin;
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    validaGrabar() {
        return super.validaGrabar('NO HA REALIZADO LA VALIDACIÓN DEL FORMULARIO [INFORMACION GENERAL]');
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);

        if (!this.estaVacio(resp.alertacliente)) {
            if (!this.estaVacio(resp.SSN)) {
                if (resp.SSN.isValid) {
                    resp.alertacliente.push('EL CÓDIGO TIN ES VÁLIDO');
                } else {
                    resp.alertacliente.push('EL CÓDIGO TIN NO ES VÁLIDO');
                }
            }
            this.alertService.mostrarAlerta(this.construirComentarios(resp.alertacliente), true);
        }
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

    /**Muestra lov de personas */
    mostrarLovPersonas(): void {
        // this.lovPersonas.mfiltros.tipodepersona = 'N';
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            this.mcampos.fnacimiento = reg.registro.fnacimiento
            this.mfiltrosigual.pk_cpersona = this.mcampos.cpersona;
            this.onChangeTipoPersona(reg.registro.tp);
            this.consultar();
        }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaProf = super.crearConsulta('TperEstatusIndiciosFatca', 'Y', 't.nombre', null, null, null);
        consultaProf.cantidad = 20;
        this.addConsultaCatalogos('ESTATUSINDICIOSFATCA', consultaProf, null, null, null);

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        let lista: any[] = resp.ESTATUSINDICIOSFATCA;
        if (!this.estaVacio(lista)) {
            this.lestatusTotal = [...lista];
            this.onChangeTipoPersona('N');
        }
    }

    onChangeTipoPersona(valor) {
        this.lestatus = this.lestatusTotal.filter(obj => { return obj.pk.tipodepersona == valor })
            .map(obj => { return { label: obj.nombre, value: obj.pk.cestatustin } });
        this.lestatus.unshift({ label: '...', value: null });
    }

}
