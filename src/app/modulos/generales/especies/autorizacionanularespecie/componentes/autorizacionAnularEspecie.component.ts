import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService, SelectItem } from 'primeng/api';
import { LovModulosComponent } from '@cima/modulos/generales/lov/modulos/componentes/lov.modulos.component';
import { NgModule } from '@angular/core';
import { SharedModule } from '@cima/util/shared/shared.module';
@Component({
    selector: 'app-autorizacion-anular-especie',
    templateUrl: 'autorizacionAnularEspecie.html',
    standalone: true,
    imports: [SharedModule, LovModulosComponent]

})
export class AutorizacionAnularEspecieComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovModulosComponent, { static: false })
    private lovmodulo: LovModulosComponent;

    public ltipoespecie: SelectItem[] = [{ label: '...', value: null }];
    public lestadoAutorizacion: SelectItem[] = [{ label: '...', value: null }];
    public lespeciesAnuladas: any = [];
    public mostrarDialogoAnular = false;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TgenEspecieControlAnulacion', 'ESPECIECONTROLANULACION', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);

        this.consultarCatalogos();
    }

    ngAfterViewInit() {
        this.mfiltrosigual.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.mfiltrosigual.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.mfiltrosigual.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
        this.mfiltrosigual.cdetalleestadoautorizacion = 'PEN';
    }

    crearNuevo() {
        //
    }

    actualizar() {
        //
    }

    eliminar() {
        //
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        this.registro = registro;
        this.consultarEspeciesAnular(this.registro);
        this.mostrarDialogoAnular = true;
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        const mfiltrosespa = {
            "t.pk.ctipoespecie= ": this.mfiltrosigual.ctipoespecie
        };
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.fingreso', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenTipoEspecie', 'nombre', 'ntipoespecie', 'i.pk.ctipoespecie = t.pk.ctipoespecie');
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'nestado', 'i.pk.ccatalogo = 9484 and i.pk.cdetalle = t.cdetalleestadoautorizacion');
        consulta.cantidad = 30;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {

    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        if (resp.ESPECIECONTROLANULACION && resp.ESPECIECONTROLANULACION.length === 0) {
            this.mostrarMensajeWarn('NO EXISTE ANULACIONES PENDIENTES A PROCESAR');
            return;
        }
    }

    postQueryCatalogos(resp) {
        if (resp.ListaAnulaciones) {
            this.lespeciesAnuladas = resp.ListaAnulaciones;
        }
    }


    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        if (this.registro.cdetalleestadoautorizacion === 'PEN') {
            this.mostrarMensajeError('ESTADO DE LA ESPECIE PARA LA ANULACIÓN DEBE SER DIFERENTE A PENDIENTE');
            return;
        }
        this.rqMantenimiento.cespecierango = this.registro.cespecierango;
        this.rqMantenimiento.cespecierangoagencia = this.registro.cespecierangoagencia;
        this.rqMantenimiento.cespecierangousuario = this.registro.cespecierangousuario;
        this.rqMantenimiento.cespeciecsucursal = this.mfiltrosigual.csucursal;
        this.rqMantenimiento.cespeciecagencia = this.mfiltrosigual.cagencia;
        this.rqMantenimiento.cespeciecusuario = this.registro.cusuarioanulacion;
        this.rqMantenimiento.ctipoespecie = this.registro.pk.ctipoespecie;
        this.rqMantenimiento.valorinicial = this.registro.pk.valorinicial;
        this.rqMantenimiento.valorfinal = this.registro.pk.valorfinal;
        this.rqMantenimiento.cdetalleautorizacion = this.registro.cdetalleestadoautorizacion;
        this.crearDtoMantenimiento();

        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        if (resp.cod == 'OK') {
            this.mostrarDialogoAnular = false;
            this.consultar();
        }
    }

    mostrarLovModulo(): void {
        this.lovmodulo.showDialog();
    }

    fijarLovModulo(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cmodulo = reg.registro.pk;
            this.mcampos.nmodulo = reg.registro.nombre;

            if (this.ltipoespecie.length > 1) {
                this.ltipoespecie = [{ label: '...', value: null }];
            }
            this.mfiltrosigual.ctipoespecie = null;
            this.consultarCatalogosTipoEspecie();
        }
    }

    onChangeTipoEspecie(): void {
        this.consultar();
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consEstado = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: '9484' }, {});
        consEstado.cantidad = 60;
        this.addConsultaCatalogos('ESTADOS', consEstado, this.lestadoAutorizacion, super.llenaListaCatalogo, 'pk.cdetalle');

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

    consultarEspeciesAnular(reg: any) {
        const mfiltroscontrol = {
            "t.ctipoespecie = ": `'${reg.pk.ctipoespecie}'`,
            "t.ccompania = ": reg.ccompania,
            "t.cagencia = ": reg.cagencia,
            "t.cusuario = ": reg.cusuarioanulacion,
            "t.csucursal = ": reg.csucursal,
            "t.cespecierango = ": reg.cespecierango,
            "t.cespecierangoagencia = ": reg.cespecierangoagencia,
            "t.cespecierangousuario = ": reg.cespecierangousuario,
            "t.cdetalleestadoautorizacion = ": `'${reg.cdetalleestadoautorizacion}'`,
            "t.numespecie ": `between ${reg.pk.valorinicial} and ${reg.pk.valorfinal}`
        };

        const consultaAnulaciones = super.crearConsulta('TgenEspecieControl', 'Y', 't.numespecie', null, mfiltroscontrol);
        consultaAnulaciones.addSubquery('TgenCatalogoDetalle', 'nombre', 'nestado', 'i.pk.ccatalogo = 9484 and i.pk.cdetalle = t.cdetalleestadoautorizacion');
        consultaAnulaciones.cantidad = 100;
        this.addConsultaCatalogos('ListaAnulaciones', consultaAnulaciones, this.lespeciesAnuladas, super.llenaListaCatalogo, 'pk');

        this.ejecutarConsultaCatalogos();
    }
}
