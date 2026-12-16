import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
    selector: 'app-usuario-apoyo-param',
    templateUrl: 'usuarioApoyo.html',
    standalone: true,
    imports: [SharedModule, LovUsuariosComponent]
})
export class UsuarioApoyoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovUsuariosComponent, { static: false })
    lovUsuarios: LovUsuariosComponent;

    lsucursales: SelectItem[] = [{ label: '...', value: null }];

    tipoUsuario: number;
    edit: boolean = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TbpmUsuarioApoyo', 'TBPMUSUARIOAPOYO', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
        this.consultarCatalogos();
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.csucursal = this.mfiltros.csucursal;
        this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.edit = true;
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
        this.edit = false;
    }

    // Inicia CONSULTA *********************
    public consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cusuario', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nusuario', 'i.pk.ccompania=' + this.appService.dtoServicios.mradicacion.ccompania + ' and i.pk.cpersona=(select ud.cpersona from TsegUsuarioDetalle ud where t.pk.cusuario=ud.pk.cusuario and ud.pk.ccompania=i.pk.ccompania)');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nasesor', 'i.pk.ccompania=' + this.appService.dtoServicios.mradicacion.ccompania + ' and i.pk.cpersona=(select ud.cpersona from TsegUsuarioDetalle ud where t.cusuarioapoyo=ud.pk.cusuario and ud.pk.ccompania=i.pk.ccompania)');
        consulta.cantidad = 20;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta("TgenSucursal", "Y", "t.nombre", {}, {});
        consultaSucursal.cantidad = 1000;
        this.addConsultaCatalogos("SUCURSAL", consultaSucursal, this.lsucursales, super.llenaListaCatalogo, "pk.csucursal");

        this.ejecutarConsultaCatalogos();
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    mostrarLovUsuarios(tipo: number): void {
        if (this.estaVacio(this.mfiltros.csucursal)) {
            this.mostrarMensajeError("DEBE SELECCIONAR UNA SUCURSAL PARA PODER BUSCAR USUARIOS");
            return;
        }
        this.tipoUsuario = tipo;
        this.lovUsuarios.mdesabilitaFiltros['csucursal'] = true;
        this.lovUsuarios.mfiltrosigual.csucursal = this.mfiltros.csucursal;
        this.lovUsuarios.showDialog();
        this.lovUsuarios.consultar();
    }

    fijarLovUsuariosSelec(reg: any): void {
        if (reg.registro !== undefined) {
            if (this.tipoUsuario === null) {
                this.mfiltros.pk_cusuario = reg.registro.mdatos.cusuario;
                this.mcampos.npersona = reg.registro.mdatos.npersona;
                return;
            }
            if (this.tipoUsuario === 1) {
                this.registro.pk.cusuario = reg.registro.mdatos.cusuario;
                this.registro.mdatos.nusuario = reg.registro.mdatos.npersona;
                this.tipoUsuario = null;
                return;
            }
            if (this.tipoUsuario === 2) {
                this.registro.cusuarioapoyo = reg.registro.mdatos.cusuario;
                this.registro.mdatos.nasesor = reg.registro.mdatos.npersona;
                this.tipoUsuario = null;
                return;
            }

        }
    }

}
