import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovNominaComponent } from '../../../lov/nomina/componentes/lov.nomina.component';
import { JasperComponent } from '../../../../../util/componentes/jasper/componentes/jasper.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '../../../../../util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-rol-pagos',
    templateUrl: 'rolpagos.html',
    standalone: true,
    imports: [SharedModule, LovNominaComponent, JasperModule, LovPersonasComponent],
})
export class RolPagosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('lovnomina', { static: false })
    private lovNomina: LovNominaComponent;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(JasperComponent, { static: false })
    public jasper: JasperComponent;

    public ltiponomina: SelectItem[] = [{ label: '...', value: null }];
    public lmes: SelectItem[] = [{ label: '...', value: null }];
    public lcargos: any;
    public ultimocargo: any;
    registroConFechaInicioMayor: any;

    constructor(router: Router, appService: AppService, public route: ActivatedRoute) {
        super(router, appService, 'ABSTRACT', 'NOMINA', true, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();
        this.consultarCatalogos();
        if (this.tran == 43) { // rol de pagos del usuario.
            this.mcampos.cpersona = this.appService.dtoServicios.mradicacion['cp'];
            this.consultar();
        }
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

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        const mFiltro = {};
        mFiltro['pk.cpersona'] = this.tran === 49 ? this.mcampos.cpersona : this.appService.dtoServicios.mradicacion['cp'];;
        const consWhastapp = super.crearConsulta('TthuEmpleadoCargo', 'Y', 't.pk.csecuencia', mFiltro, null);
        this.addConsultaPorAlias('CARGOS', consWhastapp);
    }


    public fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    habilitarEdicion() {
        return super.habilitarEdicion();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (!this.estaVacio(resp.CARGOS)) {
            this.lcargos = resp.CARGOS;
        }
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.anionomina = this.mcampos.anionomina;
        this.rqMantenimiento.mesnomina = this.mcampos.mesnomina;
        this.rqMantenimiento.ctiponomina = this.mcampos.ctiponomina;

        super.grabar();
    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    validaGrabar() {
        return true;
    }

    public postCommit(resp: any) {
        if (resp.cod != 'OK') {
            return;
        }

    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaMes = super.crearConsulta('TthuMes', 'Y', 't.pk', {}, {});
        consultaMes.cantidad = 20;
        this.addConsultaCatalogos('MES', consultaMes, this.lmes, super.llenaListaCatalogo, 'pk');

        const consultaTipoNomina = super.crearConsulta('TthuTipoNomina', 'Y', 't.nombre', {}, {});
        consultaTipoNomina.cantidad = 20;
        this.addConsultaCatalogos('TIPONOMINA', consultaTipoNomina, this.ltiponomina, super.llenaListaCatalogo, 'pk');

        this.ejecutarConsultaCatalogos();
    }

    mostrarLovPersonas(): void {
        this.lovPersonas.mfiltros.tipodepersona = 'N';
        this.lovPersonas.showDialog();
    }

    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.npersona = reg.registro.nombre;
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.identificacion = reg.registro.identificacion;
            this.mostrarLovNomina();
        }
        this.consultar();
    }

    mostrarLovNomina(): void {
        // this.lovNomina.mfiltrosigual.cerrada = true;
        // this.lovNomina.mfiltrosigual.pagada = true;
        this.lovNomina.consultar();
        this.lovNomina.showDialog();
    }

    fijarLovNominaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.anionomina = reg.registro.pk.anio;
            this.mcampos.mesnomina = reg.registro.pk.cmes;
            this.mcampos.ctiponomina = reg.registro.pk.ctiponomina;
            this.mcampos.cerrada = reg.registro.cerrada;
            this.mcampos.pagada = reg.registro.pagada;
            this.mcampos.descripcion = reg.registro.descripcion;
        }
    }

    descargarReporte(): void {
        if (this.estaVacio(this.mcampos.cpersona)) {
            return this.mostrarMensajeInfo("SELECCIONAR UNA PERSONA");
        }
        if (this.estaVacio(this.mcampos.anionomina)) {
            return this.mostrarMensajeInfo("SELECCIONAR INFORMACIÓN DE LA NÓMINA");
        }

        this.obtenerUltimoCargo();

        this.jasper.nombreReporteJasper = '14/rolpagos.jasper';
        this.jasper.nombreArchivo = 'ROL DE PAGOS';
        this.jasper.parametros.cpersona = this.mcampos.cpersona;
        this.jasper.parametros.anio = this.mcampos.anionomina;
        this.jasper.parametros.cmes = this.mcampos.mesnomina;
        this.jasper.parametros.ctiponomina = this.mcampos.ctiponomina;
        if (!this.estaVacio(this.ultimocargo)) {
            this.jasper.parametros.activo = this.ultimocargo.activo ? 1 : 0;
            this.jasper.parametros.csecuencia = this.ultimocargo.pk.csecuencia;
        }

        this.jasper.generaReporteCore();
    }

    obtenerUltimoCargo() {
        const registroMasReciente = this.lcargos.reduce((registroAnterior, registroActual) => {
            return registroActual.fingreso > registroAnterior.fingreso ? registroActual : registroAnterior;
        });
        this.ultimocargo = registroMasReciente;
    }

}

