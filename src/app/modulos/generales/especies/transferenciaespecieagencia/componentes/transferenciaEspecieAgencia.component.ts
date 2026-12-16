import { LovInventarioGeneralEspecieComponent } from './../../../lov/inventariogeneralespecie/componentes/lov.inventarioGeneralEspecie.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovModulosComponent } from '@cima/modulos/generales/lov/modulos/componentes/lov.modulos.component';
import { SharedModule } from '@cima/util/shared/shared.module';



@Component({
    selector: 'app-rangos-especie',
    templateUrl: 'transferenciaEspecieAgencia.html',
    standalone: true,
    imports: [SharedModule, LovModulosComponent, LovInventarioGeneralEspecieComponent],
})
export class TransferenciaEspecieAgenciaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovModulosComponent, { static: false })
    private lovmodulo: LovModulosComponent;

    @ViewChild(LovInventarioGeneralEspecieComponent, { static: false })
    private lovrangoespecies: LovInventarioGeneralEspecieComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    public lagenciastotal: any = [];

    public lagencias: SelectItem[] = [{ label: '...', value: null }];

    public ltipoespecie: SelectItem[] = [{ label: '...', value: null }];

    public lestados: SelectItem[] = [{ label: '...', value: null }];


    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TgenEspecieEnvio', 'TGENESPECIEENVIO', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);

        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        if (!super.validaFiltrosConsulta()) {
            return;
        }

        super.crearNuevo();
        if (this.estaVacio(this.registro.csucursal)) {
            //para encerar lista de agencias
            this.lagencias = [];
        }
        this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.cespecierango = this.mfiltrosigual.cespecierango;
        this.registro.ctipoespecie = this.mfiltrosigual.pk_ctipoespecie;
        this.registro.cusuarioenvio = this.appService.dtoServicios.mradicacion.cusuario;
        this.registro.cestadoccatalogo = 9402;
        this.registro.cestadocdetalle = 'ING';
        this.registro.mdatos.nestado = this.obtenerEtiqueta(this.registro.cestadocdetalle, this.lestados);
    }

    actualizar() {
        if (Number(this.registro.valorfinal) <= Number(this.registro.valorinicial)) {
            this.mostrarMensajeError('EL VALOR FINAL DEBE SER MAYOR AL VALOR INICIAL');
            return;
        }
        this.registro.mdatos.nsucursal = this.obtenerEtiqueta(this.registro.csucursal, this.lsucursales);
        this.registro.fenvio = new Date();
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

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.valorinicial', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'nestado', 'i.pk.ccatalogo = t.cestadoccatalogo and i.pk.cdetalle = t.cestadocdetalle');
        consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.csucursal = t.csucursal');

        consulta.cantidad = 30;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        if (this.estaVacio(this.mfiltrosigual.cespecierango)) {
            this.mostrarMensajeError('RANGO REQUERIDO');
            return;
        }
        return super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }


    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.ctipoespecie = this.mfiltrosigual.pk_ctipoespecie;
        this.rqMantenimiento.cespecierango = this.mfiltrosigual.cespecierango;
        this.rqMantenimiento.valorinicial = this.mcampos.valorinicial;
        this.rqMantenimiento.valorfinal = this.mcampos.valorfinal;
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

    mostrarLovModulo(): void {
        this.lovmodulo.showDialog();
    }

    fijarLovModulo(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cmodulo = reg.registro.pk;
            this.mcampos.nmodulo = reg.registro.nombre;
            this.consultarCatalogosTipoEspecie();
        }
    }

    mostrarLovRangoEspecies(): void {
        this.lovrangoespecies.showDialog(this.mfiltrosigual.pk_ctipoespecie);
        this.lovrangoespecies.consultar();
    }

    fijarLoveRangoEspecies(reg: any): void {
        if (reg !== null) {
            this.mfiltrosigual.cespecierango = reg.registro.pk.cespecierango;
            this.mfiltrosigual.pk_ctipoespecie = reg.registro.pk.ctipoespecie;
            this.mcampos.valorinicial = reg.registro.valorinicial;
            this.mcampos.valorfinal = reg.registro.valorfinal;

            this.limpiarMensajes();
            this.consultar();
        }
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 100;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

        const consEstado = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: '9402' }, {});
        consEstado.cantidad = 60;
        this.addConsultaCatalogos('ESTADOS', consEstado, this.lestados, super.llenaListaCatalogo, 'pk.cdetalle');


        this.ejecutarConsultaCatalogos();
    }

    consultarCatalogosTipoEspecie(): void {
        if (this.estaVacio(this.mcampos.cmodulo)) {
            this.mostrarMensajeError('MODULO REQUERIDO');
            return;
        }
        this.encerarConsultaCatalogos();

        const mfiltroEspecie = { pk_ccompania: this.appService.dtoServicios.mradicacion.ccompania, cmodulo: this.mcampos.cmodulo };
        const consTipoEspecie = super.crearConsulta('TgenTipoEspecie', 'Y', 't.nombre', null, null, mfiltroEspecie);
        consTipoEspecie.cantidad = 100;
        this.addConsultaCatalogos('TIPOESPECIE', consTipoEspecie, this.ltipoespecie, super.llenaListaCatalogo, 'pk.ctipoespecie');

        this.ejecutarConsultaCatalogos();
    }

    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.lagenciastotal = pListaResp;
    }

    fijarListaAgencias(csucursal: any) {
        this.lagencias = [];
        for (const i in this.lagenciastotal) {
            if (this.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.lagenciastotal[i];
                if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
                    this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
                }
            }
        }
        if (!this.estaVacio(this.registro.csucursal)) {
            this.registro.cagencia = this.lagencias[0].value;
        }
    }
}
