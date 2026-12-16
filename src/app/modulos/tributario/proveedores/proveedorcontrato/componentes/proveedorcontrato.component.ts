import { SelectItem, ConfirmationService } from 'primeng/api';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { LovProveedorComponent } from '@cima/modulos/proveedores/lov/proveedor/componentes/lov.proveedor.component';
import { LovEmpleadoCargoComponent } from '@cima/modulos/talentohumano/lov/empleadocargo/componentes/lov.empleadoCargo.component';
import { LovEmpleadoComponent } from '@cima/modulos/talentohumano/lov/empleado/componentes/lov.empleado.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { Message } from '@cima/libreria/Message';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { v4 as uuidv4 } from 'uuid';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';

@Component({
    selector: 'app-proveedor-contrato',
    templateUrl: 'proveedorcontrato.html',
    standalone: false
})
export class ProveedorContratoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('lovProveedor', { static: false })
    public lovProveedores: LovProveedorComponent;

    @ViewChild(LovEmpleadoCargoComponent, { static: false })
    lovcargos: LovEmpleadoCargoComponent

    @ViewChild('lovFuncionarios', { static: false })
    public lovFuncionarios: LovEmpleadoComponent;

    public ltipnota: SelectItem[];

    public msgserror: Message[];

    public ltipoContrato: SelectItem[] = [{ label: '...', value: null }];
    public lestadoContrato: SelectItem[] = [{ label: '...', value: null }];
    public lvigenciaContrato: SelectItem[] = [{ label: '...', value: null }];
    public lsegmentoContrato: SelectItem[] = [{ label: '...', value: null }];
    private diasContratoCache: Map<number | null | undefined, { dias: number | string, severity: string }> = new Map();
    public ffinicioContrato: Date;
    public ffinContrato: Date;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TtrbContribuyenteContrato', 'CONTRIBUYENTECONTRATO', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.titulo = 'Ingreso nuevo contrato';
        this.registro.pk = {};
        this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.iva = false;
        this.registro.calificacionseps = false;
        this.registro.adendacontrato = false;
        this.registro.acuerdoconfidencial = false;
        this.registro.activo = true;
    }

    actualizar() {
        if (this.estaVacio(this.registro.mdatos.pk_cpersona)) {
            this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'EL PROVEEDOR ES OBLIGATORIO' }];
            return;
        }

        if (this.estaVacio(this.registro.cpersonaadministrador)) {
            this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'EL ADMINISTRADOR DE CONTRATOS ES OBLIGATORIO' }];
            return;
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
        this.titulo = 'Edición de datos contrato'
        registro.mdatos.ffin = this.integerToFormatoFechaISO(registro.ffin);
        registro.mdatos.finicio = this.integerToFormatoFechaISO(registro.finicio);
        registro.mdatos.pk_cpersona = registro.pk.cpersona;
        //registro.mdatos.proveedorrepresentantelegal = registro.mdatos.nombrerepresentantelegal
        super.selectRegistro(registro);
    }

    public ejecutarCons(event) {
        this.consultar();
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.ccontrato', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nproveedor', 'i.pk.cpersona = t.pk.cpersona');
        consulta.addSubquery('TperPersonaDetalle', 'identificacion', 'providentificacion', 'i.pk.cpersona = t.pk.cpersona');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nombreadministrador', 'i.pk.cpersona = t.cpersonaadministrador');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'proveedorrepresentantelegal', 'i.pk.cpersona = (select e.cpersonarepresentantelegal from TperJuridica e where e.pk.cpersona = t.pk.cpersona)');
        consulta.cantidad = 2000;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltros.activo = true;

        if (!this.estaVacio(this.mcampos.finicioDesde)) {
            if (this.estaVacio(this.mcampos.finicioHasta)) {
                this.mostrarMensajeError('DEBE INGRESAR UNA FECHA INICIO HASTA DEL CONTRATO');
            } else {
                this.mfiltrosesp = {
                    't.finicio ': `between ${this.fechaToInteger(this.mcampos.finicioDesde)} and ${this.fechaToInteger(this.mcampos.finicioHasta)}`
                }
            }
        }

        if (!this.estaVacio(this.mcampos.ffinDesde)) {
            if (this.estaVacio(this.mcampos.ffinHasta)) {
                this.mostrarMensajeError('DEBE INGRESAR UNA FECHA FIN HASTA DEL CONTRATO');
            } else {
                this.mfiltrosesp = {
                    't.ffin ': `between ${this.fechaToInteger(this.mcampos.ffinDesde)} and ${this.fechaToInteger(this.mcampos.ffinHasta)}`
                }
            }
        }

    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        this.clearDiasContratoCache();
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        super.grabar();
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const mfiltrosMetodo: any = { pk_ccatalogo: 9466, activo: true };
        const consultaTipoContrato = super.crearConsulta(
            "TgenCatalogoDetalle",
            "Y",
            "t.nombre",
            null,
            null,
            mfiltrosMetodo
        );
        consultaTipoContrato.cantidad = 20;
        this.addConsultaCatalogos(
            "TIPOCONTRATO",
            consultaTipoContrato,
            this.ltipoContrato,
            super.llenaListaCatalogo,
            "pk.cdetalle"
        );

        const mfiltrosEstadoContrato: any = { pk_ccatalogo: 9467, activo: true };
        const consultaEstadoContrato = super.crearConsulta(
            "TgenCatalogoDetalle",
            "Y",
            "t.nombre",
            null,
            null,
            mfiltrosEstadoContrato
        );
        consultaEstadoContrato.cantidad = 20;
        this.addConsultaCatalogos(
            "ESTADOCONTRATO",
            consultaEstadoContrato,
            this.lestadoContrato,
            super.llenaListaCatalogo,
            "pk.cdetalle"
        );

        const mfiltrosVigenciaContrato: any = { pk_ccatalogo: 9468, activo: true };
        const consultaVigenciaContrato = super.crearConsulta(
            "TgenCatalogoDetalle",
            "Y",
            "t.nombre",
            null,
            null,
            mfiltrosVigenciaContrato
        );
        consultaVigenciaContrato.cantidad = 20;
        this.addConsultaCatalogos(
            "VIGENCIACONTRATO",
            consultaVigenciaContrato,
            this.lvigenciaContrato,
            super.llenaListaCatalogo,
            "pk.cdetalle"
        );

        const mfiltrosSegmentoContrato: any = { pk_ccatalogo: 9469, activo: true };
        const consultaSegmentoContrato = super.crearConsulta(
            "TgenCatalogoDetalle",
            "Y",
            "t.nombre",
            null,
            null,
            mfiltrosSegmentoContrato
        );
        consultaSegmentoContrato.cantidad = 20;
        this.addConsultaCatalogos(
            "SEGMENTOCONTRATO",
            consultaSegmentoContrato,
            this.lsegmentoContrato,
            super.llenaListaCatalogo,
            "pk.cdetalle"
        );


        this.ejecutarConsultaCatalogos();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        this.consultar();
    }

    manejaNotaCredito(event: any): void {
        if (event.value === true) {
            this.mfiltros.esnotacredito = 1;
            this.consultar();
        } else {
            this.mfiltros.esnotacredito = 0;
            this.consultar();
        }
    }

    fijarLovProveedorSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.mdatos.nproveedor = reg.registro.nombre;
            this.registro.mdatos.pk_cpersona = reg.registro.cpersona;
            this.registro.pk_cpersona = reg.registro.cpersona;
            this.registro.mdatos.proveedorrepresentantelegal = reg.registro.proveedorrepresentantelegal;

        }
    }

    mostrarLovProveedor(): void {
        this.lovProveedores.showDialog();
    }

    fijarLovCargoEmpleadoSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.mdatos.nombreadministrador = reg.registro.nombre;
            this.registro.cpersonaadministrador = reg.registro.mcampos.cpersona;
            this.registro.careaadministrador = reg.registro.carea;
            this.registro.ccargoadministrador = reg.registro.ccargo;
        }
    }

    mostrarLovFuncionario(): void {
        this.lovFuncionarios.showDialog();
    }

    fijarLovFuncionarioSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.lovcargos.fijarLovPersonasSelec(reg);
        }
    }

    onFInicioSeleccionada() {
        // Convierte la fecha a entero u otro formato, según necesitas
        this.registro.finicio = this.fechaToInteger(this.registro.mdatos.finicio);
    }

    onFFinSeleccionada() {
        // Convierte la fecha a entero u otro formato, según necesitas
        if (!this.estaVacio(this.registro.mdatos.ffin)) {
            this.registro.ffin = this.fechaToInteger(this.registro.mdatos.ffin);
        }
    }

    onTipoContratoSelect(event: any) {
        this.registro.ccatalogotipo = 9466;
    }

    onEstadoContratoSelect(event: any) {
        this.registro.ccatalogoestado = 9467;
    }

    onEstadoVigenciaContratoSelect(event: any) {
        this.registro.ccatalogoestadovigencia = 9468;
    }
    onSegmentoContratoSelect(event: any) {
        this.registro.ccatalogosegmento = 9469;
    }
    contratoFecha(event: any) {
        console.log('Contrato Indefinido cambiado:', event);
        if (this.registro.contratoindefinido) {
            this.registro.mdatos.ffin = null;
            this.registro.ffin = null;
        }
    }

    /*=======================================
    Se aplica memoización para optimizar el cálculo de días restantes del contrato
    =======================================*/
    calcularDiasContrato(ffin: number | null | undefined): { dias: number | string, severity: string } {
        if (this.diasContratoCache.has(ffin)) {
            //console.log(`Utilizando cache: ${ffin}`);
            return this.diasContratoCache.get(ffin)!;
        }

        //console.log(`Utilizando el calculo de DIAS : ${ffin}`);
        const result = this.procesoCalculoDiasContrato(ffin);
        this.diasContratoCache.set(ffin, result);
        return result;
    }

    private procesoCalculoDiasContrato(ffin: number | null | undefined): { dias: number | string, severity: string } {
        if (!ffin) {
            return { dias: 'Indefinido', severity: 'success' };
        }

        const fechaFin = this.integerToDate(ffin);
        if (!fechaFin || isNaN(fechaFin.getTime())) {
            return { dias: 'Indefinido', severity: 'success' };
        }

        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        fechaFin.setHours(0, 0, 0, 0);

        const diffMs = fechaFin.getTime() - hoy.getTime();
        const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

        let severity: string;
        if (diffDays <= 0) {
            severity = 'expired';
        } else if (diffDays <= 7) {
            severity = 'critical';
        } else if (diffDays <= 15) {
            severity = 'danger';
        } else if (diffDays <= 30) {
            severity = 'warning';
        } else {
            severity = 'info';
        }

        return { dias: diffDays, severity };
    }

    private clearDiasContratoCache(): void {
        this.diasContratoCache.clear();
    }

    eliminarRegistro(reg: any) {
        this.confirmationService.confirm({
            message: 'Está seguro que desea eliminar?',
            header: 'Confirmación',
            acceptLabel: 'Sí',
            rejectLabel: 'No',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                reg.activo = false
                this.selectRegistro(reg);
                super.actualizar();
                //this.eliminarReg();
            }
        });
    }

    eliminarReg() {
        const lregistrosaux = [...this.lregistros];
        lregistrosaux.splice(this.lregistros.indexOf(this.registroSeleccionado), 1);
        this.lregistros = lregistrosaux;
    }
}