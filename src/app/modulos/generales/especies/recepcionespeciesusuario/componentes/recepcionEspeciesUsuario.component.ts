import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService, SelectItem } from 'primeng/api';
import { LovModulosComponent } from '@cima/modulos/generales/lov/modulos/componentes/lov.modulos.component';
import { LovInventarioAgenciaEspecieComponent } from '@cima/modulos/generales/lov/inventarioagenciaespecie/componentes/lov.inventarioAgenciaEspecie.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
    selector: 'app-recep-especie-usuario',
    templateUrl: 'recepcionEspeciesUsuario.html',
    standalone: true,
    imports: [SharedModule, LovModulosComponent],
})
export class RecepcionEspeciesUsuarioComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovModulosComponent, { static: false })
    private lovmodulo: LovModulosComponent;

    @ViewChild(LovInventarioAgenciaEspecieComponent, { static: false })
    private lovrangoespeciesagencia: LovInventarioAgenciaEspecieComponent;

    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    public ltipoespecie: SelectItem[] = [{ label: '...', value: null }];

    public lestados: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TgenEspecieTransfAgencia', 'RECEPCIONESPECIESUSUARIO', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);

        this.consultarCatalogos();
    }

    ngAfterViewInit() {
        this.mfiltrosigual.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.mfiltrosigual.cusuarioasignado = this.appService.dtoServicios.mradicacion.cusuario;
    }

    crearNuevo() {
        //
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
        // super.eliminar();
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
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersonatransfiere', 'i.pk.ccompania=t.ccompania and i.pk.cpersona=(select ud.cpersona from TsegUsuarioDetalle ud where t.cusuariotransfiere=ud.pk.cusuario and ud.pk.ccompania=i.pk.ccompania)');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersonaasignada', 'i.pk.ccompania=t.ccompania and i.pk.cpersona=(select ud.cpersona from TsegUsuarioDetalle ud where t.cusuarioasignado=ud.pk.cusuario and ud.pk.ccompania=i.pk.ccompania)');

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
            this.mcampos.valorinicial = null;
            this.mcampos.valorfinal = null;

            this.consultarCatalogosTipoEspecie();
        }
    }

    onChangeTipoEspecie(): void {
        this.consultar();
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

    public autorizar() {
        this.confirmationService.confirm({
            message: 'Está seguro que desea autorizar?',
            header: 'Confirmación',
            acceptLabel: 'Sí',
            rejectLabel: 'No',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                this.registro.fresultadotransferencia = new Date().getTime();
                this.registro.cestadocdetalle = 'APR';
                this.registro.mdatos.nestado = this.obtenerEtiqueta(this.registro.cestadocdetalle, this.lestados);

                this.actualizar();
                this.grabar();
            }
        });
    }

    public negar() {
        this.confirmationService.confirm({
            message: 'Está seguro que desea negar?',
            header: 'Confirmación',
            acceptLabel: 'Sí',
            rejectLabel: 'No',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                // this.selectRegistro(reg);

                this.registro.fresultadotransferencia = new Date().getTime();
                this.registro.cestadocdetalle = 'NEG';
                this.registro.mdatos.nestado = this.obtenerEtiqueta(this.registro.cestadocdetalle, this.lestados);

                this.actualizar();
                this.grabar();

            }
        });
    }
}
