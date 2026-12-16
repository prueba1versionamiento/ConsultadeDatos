import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovModulosComponent } from '@cima/modulos/generales/lov/modulos/componentes/lov.modulos.component';
import { EspecieControlComponent } from './_especieControl.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
    selector: 'app-inv-usuario-especie',
    templateUrl: 'inventarioUsuarioEspecie.html',
    standalone: true,
    imports: [SharedModule, LovModulosComponent, EspecieControlComponent],
})
export class InventarioUsuarioEspecieComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovModulosComponent, { static: false })
    private lovmodulo: LovModulosComponent;

    @ViewChild(EspecieControlComponent, { static: false })
    private control: EspecieControlComponent;

    public ltipoespecie: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TgenEspecieRangoUsuario', 'TGENESPECIERANGOUSUARIO', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
        this.mfiltrosigual.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.mfiltrosigual.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
        this.mfiltrosigual.pk_csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.mfiltrosigual.pk_cagencia = this.appService.dtoServicios.mradicacion.cagencia;
        this.mfiltrosigual.pk_cagencia = this.appService.dtoServicios.mradicacion.cagencia;
    }

    crearNuevo() {
        //
    }

    actualizar() {
        //  super.actualizar();
    }

    eliminar() {
        // super.eliminar();
    }

    cancelar() {
        this.mostrarDialogoGenerico = false;
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);


        this.control.mfiltrosigual.ccompania = this.registro.pk.ccompania;
        this.control.mfiltrosigual.csucursal = this.registro.pk.csucursal;
        this.control.mfiltrosigual.cagencia = this.registro.pk.cagencia;
        this.control.mfiltrosigual.ctipoespecie = this.registro.pk.ctipoespecie;
        this.control.mfiltrosigual.cusuario = this.registro.cusuario;

        this.control.mfiltrosigual.cespecierango = this.registro.pk.cespecierango;
        this.control.mfiltrosigual.cespecierangoagencia = this.registro.pk.cespecierangoagencia;
        this.control.mfiltrosigual.cespecierangousuario = this.registro.pk.cespecierangousuario;
        this.control.consultar();
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.valorinicial', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenTipoEspecie', 'nombre', 'ntipoespecie', 'i.pk.ccompania = t.pk.ccompania and i.pk.ctipoespecie = t.pk.ctipoespecie');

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
    }

    grabar(): void {
        //
    }

    public postCommit(resp: any) {
        // super.postCommitEntityBean(resp);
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
}
