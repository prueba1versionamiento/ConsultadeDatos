import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovEmpleadoComponent } from '@cima/modulos/talentohumano/lov/empleado/componentes/lov.empleado.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { SharedModule } from '@cima/util/shared/shared.module';
import { SelectItem } from 'primeng/api';

@Component({
    selector: 'app-ope-asignacion',
    templateUrl: '_opeAsignacion.html',
    standalone: true,
    imports: [SharedModule, JasperModule, LovEmpleadoComponent]
})
export class OpeAsignacionComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('asignado', { static: false })
    private lovPerAsignada: LovEmpleadoComponent;

    @ViewChild('jactaentrega', { static: false })
    public jactaentrega: JasperComponent;

    public lareas: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TacfOperacionAsignacion', 'ASIGNACION', true, false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.cpersonaentrega = this.appService.dtoServicios.mradicacion['cp'];
        this.registro.mdatos.npersonaentrega = this.appService.dtoServicios.mradicacion['np'];
        this.registro.fentrega = this.fechaToInteger(new Date());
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

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'N', '', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    public postQuery(resp: any) {
        if (resp.cod === 'OK') {
            if (resp.CARGOEMPLEADO == null) {
                this.mostrarMensajeError(`LA PERSONA A ASIGNAR NO CUENTA CON UN CARGO ACTIVO`);
                this.mcampos.carea = "";
                this.mcampos.ncargo = "";
                return;
            }
            const area = this.lareas.find(elem => elem.value === resp.CARGOEMPLEADO.carea);
            this.registro.carea = resp.CARGOEMPLEADO.carea;
            this.registro.ccargo = resp.CARGOEMPLEADO.ccargo;
            this.mcampos.carea = resp.CARGOEMPLEADO.carea;
            this.mcampos.ccargo = resp.CARGOEMPLEADO.ccargo;
            this.mcampos.ncargo = resp.CARGOEMPLEADO.mdatos.ncargo;
        }
        super.postQueryEntityBean(resp);
    }

    grabar(): void {
        this.actualizar();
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
    }

    mostrarLovPersonaAsiganda(): void {
        this.lovPerAsignada.showDialog();
    }

    fijarLovPersonaAsiganda(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.mdatos.nasignado = reg.registro.nombre;
            this.registro.cpersonaasignada = reg.registro.cpersona;
            this.consultarCatalogos();
        }
    }

    descargarReporteActaEntrega(): void {
        this.jactaentrega.nombreReporteJasper = '13/entregaactivo.jasper';
        this.jactaentrega.nombreArchivo = 'ACTA_ENTREGA-' + this.registro.pk;

        // Agregar parametros
        this.jactaentrega.parametros.casignacion = this.registro.pk;
        this.jactaentrega.generaReporteCore();
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaCargo = super.crearConsulta('TthuEmpleadoCargo', 'N', 't.pk', null, { "t.activo =": 1, "t.pk.cpersona =": this.registro.cpersonaasignada });
        consultaCargo.addSubquery('TgenCargo', 'nombre', 'ncargo', 'i.pk.ccargo = t.ccargo and i.pk.carea = t.carea');
        this.addConsultaPorAlias('CARGOEMPLEADO', consultaCargo);
        super.consultar();
    }
}
