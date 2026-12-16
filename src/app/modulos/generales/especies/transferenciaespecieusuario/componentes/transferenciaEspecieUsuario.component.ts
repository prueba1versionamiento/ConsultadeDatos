import { LovInventarioGeneralEspecieComponent } from '../../../lov/inventariogeneralespecie/componentes/lov.inventarioGeneralEspecie.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovModulosComponent } from '@cima/modulos/generales/lov/modulos/componentes/lov.modulos.component';
import { LovInventarioAgenciaEspecieComponent } from '@cima/modulos/generales/lov/inventarioagenciaespecie/componentes/lov.inventarioAgenciaEspecie.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-transf-especie-usuario',
    templateUrl: 'transferenciaEspecieUsuario.html',
    standalone: true,
    imports: [SharedModule, LovModulosComponent,
        LovInventarioAgenciaEspecieComponent, LovUsuariosComponent],
})
export class TransferenciaEspecieUsuarioComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovModulosComponent, { static: false })
    private lovmodulo: LovModulosComponent;

    @ViewChild(LovInventarioAgenciaEspecieComponent, { static: false })
    private lovrangoespeciesagencia: LovInventarioAgenciaEspecieComponent;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    public ltipoespecie: SelectItem[] = [{ label: '...', value: null }];

    public lestados: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TgenEspecieTransfAgencia', 'TRANSFESPECIEUSUARIO', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);

        this.consultarCatalogos();
    }

    ngAfterViewInit() {
        this.mfiltrosigual.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    crearNuevo() {
        if (!super.validaFiltrosConsulta()) {
            return;
        }

        super.crearNuevo();

        this.registro.ccompania = this.mfiltrosigual.pk_ccompania;
        this.registro.csucursal = this.mfiltrosigual.csucursal;
        this.registro.cagencia = this.mfiltrosigual.cagencia;
        this.registro.cespecierango = this.mfiltrosigual.cespecierango;
        this.registro.cespecierangoagencia = this.mfiltrosigual.cespecierangoagencia;
        this.registro.ctipoespecie = this.mfiltrosigual.ctipoespecie;
        this.registro.cusuariotransfiere = this.appService.dtoServicios.mradicacion.cusuario;
        this.registro.cestadoccatalogo = 9402;
        this.registro.cestadocdetalle = 'ING';
        this.registro.mdatos.nestado = this.obtenerEtiqueta(this.registro.cestadocdetalle, this.lestados);
        this.registro.esdevolucion = false;
    }

    actualizar() {
        if (Number(this.registro.valorfinal) <= Number(this.registro.valorinicial)) {
            this.mostrarMensajeError('EL VALOR FINAL DEBE SER MAYOR AL VALOR INICIAL');
            return;
        }

        this.registro.ftransferencia = new Date();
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
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.ccompania=t.ccompania and i.pk.cpersona=(select ud.cpersona from TsegUsuarioDetalle ud where t.cusuarioasignado=ud.pk.cusuario and ud.pk.ccompania=i.pk.ccompania)');

        consulta.cantidad = 30;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltrosigual.esdevolucion = false;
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
        this.rqMantenimiento.ctipoespecie = this.mfiltrosigual.ctipoespecie;
        this.rqMantenimiento.cespecierango = this.mfiltrosigual.cespecierango;
        this.rqMantenimiento.cespecierangoagencia = this.mfiltrosigual.cespecierangoagencia;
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
            if (this.ltipoespecie.length > 1) {
                this.ltipoespecie = [{ label: '...', value: null }];
            }

            this.lregistros = [];

            this.mcampos.cmodulo = reg.registro.pk;
            this.mcampos.nmodulo = reg.registro.nombre;

            this.mfiltrosigual.cespecierango = null;
            this.mfiltrosigual.ctipoespecie = null;
            this.mcampos.valorinicial = null;
            this.mcampos.valorfinal = null;

            this.consultarCatalogosTipoEspecie();
        }
    }

    onChangeTipoEspecie(event: any) {
        if (event?.value !== null && event?.value !== undefined) {
            this.lregistros = [];

            this.mcampos.valorinicial = null;
            this.mcampos.valorfinal = null;

            this.mostrarLovRangoEspecies();
        } else {
            this.mostrarMensajeError('TIPO DE ESPECIE REQUERIDO');
        }
    }

    mostrarLovRangoEspecies(): void {
        this.lovrangoespeciesagencia.mfiltrosigual.pk_csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.lovrangoespeciesagencia.mfiltrosigual.pk_cagencia = this.appService.dtoServicios.mradicacion.cagencia;
        this.lovrangoespeciesagencia.mfiltrosigual.pk_ctipoespecie = this.mfiltrosigual.pk_ctipoespecie;
        this.lovrangoespeciesagencia.mfiltrosigual.pk_ccompania = this.mfiltrosigual.pk_ccompania;

        this.lovrangoespeciesagencia.showDialog();
        this.lovrangoespeciesagencia.consultar();
    }

    fijarLoveRangoEspecies(reg: any): void {
        if (reg !== null) {
            this.mfiltrosigual.cespecierangoagencia = reg.registro.pk.cespecierangoagencia;
            this.mfiltrosigual.cespecierango = reg.registro.pk.cespecierango;
            this.mfiltrosigual.csucursal = reg.registro.pk.csucursal;
            this.mfiltrosigual.cagencia = reg.registro.pk.cagencia;
            this.mfiltrosigual.ctipoespecie = reg.registro.pk.ctipoespecie;

            this.mcampos.valorinicial = reg.registro.valorinicial;
            this.mcampos.valorfinal = reg.registro.valorfinal;

            this.limpiarMensajes();
            this.consultar();
        }
    }

    mostrarLovUsuarios(): void {
        this.lovUsuarios.mostrarSucursal = false;
        this.lovUsuarios.mfiltrosigual.csucursal = this.mfiltrosigual.csucursal;
        this.lovUsuarios.showDialog();
    }

    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cusuarioasignado = reg.registro.mdatos.cusuario;
            this.registro.mdatos.npersona = reg.registro.mdatos.npersona;
        }
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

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
}
