import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { ConfirmationService, SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-autorizacion-prelegal',
    templateUrl: 'autorizacionprelegal.html',
    standalone: true,
    imports: [SharedModule],
})
export class AutorizacionPreLegalComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovUsuariosComponent, { static: false })
    lovUsuarios: LovUsuariosComponent;

    lsucursales: SelectItem[] = [{ label: '...', value: null }];
    filterEspecie = '';
    filterOperacion = '';
    filterUsuarioIng = '';
    tipoUsuario: number;
    edit: boolean = false;
    columnaParaOrdenar: string;
    ordenAscendente: null;
    lregistrosaux = [];

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TcobPreLegalAprobacion', 'PRELEGALAPROBACION', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultar();
    }

    ngAfterViewInit() {

    }

    crearNuevo() {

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
        this.encerarConsulta();
        this.mfiltros = null;
        this.mfiltrosesp = null;
        this.mfiltrosigual.tipoaccioncdetalle = 'ING';
        this.mfiltrosigual.cusuarioasignado = this.appService.dtoServicios.mradicacion.cusuario;
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.coperacion', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.cantidad = 50;
        this.addConsulta(consulta);
        return consulta;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (!this.estaVacio(resp.PRELEGALAPROBACION)) {
            this.lregistros = resp.PRELEGALAPROBACION;
            this.lregistrosaux = this.lregistros;
            super.postQueryEntityBean(resp);
            this.filterTable();
        }
    }

    consultarCatalogos(): any {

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
        if (resp.cod === 'OK') {
            this.lregistros = [];
            this.consultar();
        }
    }


    filterTable() {
        this.columnaParaOrdenar = '';
        this.ordenAscendente = null;
        this.lregistros = this.lregistrosaux.filter((item) => {
            return (
                item.pk.toString().includes(this.filterEspecie) &&
                item.coperacion.toLowerCase().includes(this.filterOperacion.toLowerCase()) &&
                item.cusuarioing.toLowerCase().includes(this.filterUsuarioIng.toLowerCase())
            );
        });
    }

    filterTableClear() {
        this.lregistros = this.lregistrosaux.filter((item) => {
            return (
                item.pk.toString().includes(this.filterEspecie) &&
                item.coperacion.toLowerCase().includes(this.filterOperacion.toLowerCase()) &&
                item.cusuarioing.toLowerCase().includes(this.filterUsuarioIng.toLowerCase())
            );
        });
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
                this.registro.tipoaccioncdetalle = 'APR';
                this.registro.cusuarioautorizador = this.appService.dtoServicios.mradicacion.cusuario;
                this.registro.csucursalautorizador = this.appService.dtoServicios.mradicacion.csucursal;
                this.registro.cagenciaautorizador = this.appService.dtoServicios.mradicacion.cagencia;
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
                this.registro.tipoaccioncdetalle = 'ANU';
                this.registro.cusuarioautorizador = this.appService.dtoServicios.mradicacion.cusuario;
                this.registro.csucursalautorizador = this.appService.dtoServicios.mradicacion.csucursal;
                this.registro.cagenciaautorizador = this.appService.dtoServicios.mradicacion.cagencia;
                this.actualizar();
                this.grabar();
            }
        });
    }

}
