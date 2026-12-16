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
    templateUrl: 'inventarioGeneralEspecie.html',
    standalone: true,
    imports: [SharedModule, LovModulosComponent],
})
export class InventarioGeneralEspecieComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovModulosComponent, { static: false })
    private lovmodulo: LovModulosComponent;

    public ltipoespecie: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TgenEspecieRango', 'TGENESPECIERANGO', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);

        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        if (!this.validaFiltrosConsulta()) {
            return;
        }

        super.crearNuevo();
        this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.pk.ctipoespecie = this.mfiltrosigual.pk_ctipoespecie;
        this.registro.mdatos.ntipoespecie = this.obtenerEtiqueta(this.mfiltrosigual.pk_ctipoespecie, this.ltipoespecie);
        this.registro.totalrango = 0;
        this.registro.totalusados = 0;
        this.registro.totalanulados = 0;
    }

    actualizar() {
        if (Number(this.registro.valorfinal) <= Number(this.registro.valorinicial)) {
            this.mostrarMensajeError('EL VALOR FINAL DEBE SER MAYOR AL VALOR INICIAL');
            return;
        }

        if (this.estaVacio(this.registro.pk.cespecierango)) {
            this.registro.totalrango = this.registro.valorfinal - this.registro.valorinicial + 1;
        }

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
        consulta.addSubquery('TgenTipoEspecie', 'nombre', 'ntipoespecie', 'i.pk.ccompania = t.pk.ccompania and i.pk.ctipoespecie = t.pk.ctipoespecie');

        consulta.cantidad = 30;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }


    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.ctipoespecie = this.mfiltrosigual.pk_ctipoespecie;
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


    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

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

}
