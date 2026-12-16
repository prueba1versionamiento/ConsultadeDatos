import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-gastos-personales',
    templateUrl: 'gastosPersonales.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent],
})
export class GastosPersonalesComponent extends BaseComponent implements OnInit, AfterViewInit {

    public lperiodo: SelectItem[] = [{ label: '...', value: null }];

    @ViewChild('tgastos', { static: false }) tgastos: ElementRef;

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    public lanio: SelectItem[] = [{ label: '...', value: null }];

    public lenfermedadcatastrofica: SelectItem[] = [{ label: '...', value: null }];

    public lcargasfamiliares: SelectItem[] = [{ label: '...', value: null }];

    public creargastopersonal = false;

    constructor(router: Router, appService: AppService, public route: ActivatedRoute) {
        super(router, appService, 'TthuGastosPersonales', 'GASTOSPERSONALES', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros, this.route);
    }

    ngAfterViewInit() {
        this.consultarCatalogos();
        this.lenfermedadcatastrofica.push({ value: true, label: "SI" });
        this.lenfermedadcatastrofica.push({ value: false, label: "NO" });
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.pk.cpersona = this.appService.dtoServicios.mradicacion['cp'];
        this.registro.pk.anio = this.anioactual;
        this.registro.pk.cmes = this.mesactual;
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
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cmes', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona=t.pk.cpersona');
        consulta.addSubquery('TthuMes', 'nombre', 'nmes', 'i.pk=t.pk.cmes');
        consulta.addSubquery('TthuNomina', 'pk.ctiponomina', 'ctiponomina', 'i.pk.anio=t.pk.anio and i.pk.cmes=t.pk.cmes');
        consulta.addSubquery('TthuCargasFamiliares', 'nombrecarga', 'ncargafamiliar', 'i.pk=t.ccargafamiliar');
        consulta.setCantidad(10);
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltrosigual.pk_anio = this.anioactual;
        if (this.tran == 48) {
            this.mfiltrosigual.pk_cpersona = this.appService.dtoServicios.mradicacion['cp'];
        }
        if (this.tran == 250) {
            this.mfiltrosigual.pk_cpersona = this.mcampos.cpersona;
        }
    }

    validaFiltrosConsulta(): boolean {
        if (this.estaVacio(this.mfiltrosigual.pk_cpersona)) {
            this.mostrarMensajeError('FILTRO DEL CÓDIGO DE PERSONA ES REQUERIDO')
            return false;
        }
        return true;
    }

    habilitarEdicion() {
        return super.habilitarEdicion();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        if (resp.cod == 'OK' && this.tran == 48) {
            this.validarMesCreacion(resp.GASTOSPERSONALES);
        }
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

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod == 'OK') {
            this.consultar();
        }
    }

    private validarMesCreacion(lgastospersonales: any[]) {
        if (lgastospersonales.length == 0) {
            this.creargastopersonal = true;
            return;
        }
        const aux = lgastospersonales.filter(e => { return e.pk.cmes == this.mesactual });
        this.creargastopersonal = this.estaVacio(aux);
    }

    mostrarLovPersonas(): void {
        this.lovPersonas.mfiltros.tipodepersona = 'N';
        if (this.tran === 6) {
            this.lovPersonas.mfiltrosesp.csocio = 'is not null';
        }
        this.lovPersonas.showDialog();
    }

    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            this.consultar();
        }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaCargasFamiliares = super.crearConsulta('TthuCargasFamiliares', 'Y', 't.nombrecarga', null, null, { escargafamiliar: true });
        consultaCargasFamiliares.cantidad = 20;
        this.addConsultaCatalogos('CARGASFAMILIARES', consultaCargasFamiliares, this.lcargasfamiliares, null, 'pk');

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        let lcargas = resp.CARGASFAMILIARES;
        if (lcargas) {
            this.lcargasfamiliares = lcargas.map(o => { return { label: o.nombrecarga, value: o.pk } });
            this.lcargasfamiliares.unshift({ label: '...', value: null });
        }
    }
}
