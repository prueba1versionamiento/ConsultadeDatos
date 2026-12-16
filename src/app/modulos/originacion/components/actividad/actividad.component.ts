import { Component, ViewChild, OnInit } from "@angular/core";
import { Router } from "@angular/router";

import { LovUsuariosOriginacionComponent } from "../../lov/usuarios/lov.usuarios.component";
import { ProcesoHijo, RegistroActividad } from "../../interfaces/seguimiento.interface";
import images from "../mocks/photos";
import { SelectItem } from "primeng/api";
import { LovOperacionPlazoFijoComponent } from "../../lov/operacion/componentes/lov.operacionPlazoFijo.component";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { Mantenimiento } from "@cima/libreria/servicios/cima-lib-dto.component";
import { SharedModule } from '@cima/util/shared/shared.module';
@Component({
    selector: 'app-actividad',
    templateUrl: 'actividad.html',
    styleUrls: ['actividad.scss'],
    standalone: true,
    imports: [SharedModule, LovUsuariosOriginacionComponent, LovOperacionPlazoFijoComponent]
})
export class ActividadComponente extends BaseComponent implements OnInit {
    @ViewChild(LovUsuariosOriginacionComponent, { static: true })
    public lovUsuariosAsesores: LovUsuariosOriginacionComponent;
    public mostrarLista: boolean = false;  // muetra lista de DPF aprovado a la de ingreso de prospección
    private CRESULTAOD_EXITOSO = 1; //CRESULTADO EXITOSO
    private CESTADO_PROCESO_NEGOCIACION = 5 // ESTADO DEL PROCESO EN NEGOCIACION 
    private CESTADO_PROCESO_CERRADO = 6 // ESTADO DEL PROCESO EN CERRADO
    public CESTADOINICIAL; //OBTENER EL CESTADO DESDE EL COMPONENTE informacion-planificacion.ts
    public tieneProductoCredito: boolean = false; //Boolean para saber si el seguimiento es de un credito 
    public responsiveOptions: any[] = [
        {
            breakpoint: '1024px',
            numVisible: 5
        },
        {
            breakpoint: '768px',
            numVisible: 3
        },
        {
            breakpoint: '560px',
            numVisible: 1
        }
    ];

    public finalizaRapido: boolean;

    @ViewChild(LovOperacionPlazoFijoComponent, { static: false })
    private lovOperacion: LovOperacionPlazoFijoComponent;

    public lresultadosprocesos: SelectItem[] = [{ label: 'EN PROCESO', value: 0 },
    { label: 'EXITOSO', value: 1 }, { label: 'FALLIDO', value: 2 }];

    public today: Date = new Date();
    public images: any;

    public constructor(router: Router, appService: AppService) {
        super(router, appService, 'ToActividad', 'ACTIVIDAD', false);
        this.images = images;
    }

    public ngOnInit(): void {
        this.finalizaRapido = false;
        this.componentehijo = this;
        super.init(this.route);
    }

    public mostrarLovUsuariosGestores(): void {
        this.lovUsuariosAsesores.showDialog();
    }

    public fijarLovUsuarioGestorSelected(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cusuarioasesor = reg.registro.mdatos.cusuario;
            this.registro.mdatos.nusuarioasesor = reg.registro.mdatos.npersona;
        }
    }

    public postQuery(resp: any) {
        if (resp.USUARIOASESOR) {
            this.registro.cusuarioasesor = resp.USUARIOASESOR.pk.cusuario;
            this.registro.mdatos.nusuarioasesor = resp.USUARIOASESOR.mdatos.nusuarioasesor;
        }
        //ENCERAR AL VOLVER A INGRESAR AL DIALOGO DE SEGUIMIENTO
        this.mostrarLista = false;
        this.encerarCoperacion();
    }

    public cargarUsuarioAsesor(cusuario: string): void {
        if (cusuario) {
            const consulta = super.crearConsulta('TsegUsuarioDetalle', 'N', 't.pk.cusuario', {}, {}, { pk_cusuario: cusuario });
            consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nusuarioasesor', 'i.pk.cpersona = t.cpersona');
            this.addConsultaPorAlias("USUARIOASESOR", consulta);
            super.consultar();
        }
    }

    public obtenerActividad(): RegistroActividad {
        return {
            cusuarioasesor: this.registro.cusuarioasesor,
            cresultado: this.registro.cresultado,
            fseguimiento: this.registro.fseguimiento,
            hseguimiento: this.registro.horaseguimiento,
            observacion: this.registro.observacion,
            finalizadorapido: !this.tieneProductoCredito ? false : this.tieneProductoCredito && this.finalizaRapido
        }
    }

    public crearDtoMantenimiento(procesohijo: ProcesoHijo[], posicion: number = 2): Mantenimiento {
        this.lmantenimiento = [];
        this.encerarRegistro();

        procesohijo.forEach(proc => {
            this.registro.esnuevo = true;
            this.registro.csolicitudproceso = proc.pk.csolicitudproceso;
            this.registro.secuenciaproceso = proc.pk.secuencia;
            this.registro.ctipoproceso = proc.ctipoproceso;
            this.registro.cestadoproceso = proc.cestadoproceso;
            this.registro.cresultadoproceso = proc.cresultado;
            this.registro.fseguimiento = proc.fproxseguimiento;
            this.registro.ccanal = proc.ccanal;
            this.registro.observacion = proc.observacion;
            this.registro.cusuariogestion = proc.cusuarioasesor;
            this.registro.coperacion = this.mcampos.coperacion;
            this.actualizar();
            this.crearNuevo();
        });

        const mantenimiento = super.getMantenimiento(posicion);
        return mantenimiento;
    }

    public encerarRegistro(): void {
        this.lregistros = [];
        this.registro = {};
        this.crearNuevo();
    }

    /** MOATRA LISTA DA DPF APERTURADO*/
    public mostrarListaDPF(event?: any): void {
        this.mostrarLista = false;
        let valueToCheck;
        if (event) {
            valueToCheck = event.value;
        } else {
            valueToCheck = this.registro.cresultado;
        }

        if (this.estaVacio(this.registro.cestadoactual)) {
            this.registro.cestadoactual = this.CESTADOINICIAL;
        }

        if (valueToCheck == this.CRESULTAOD_EXITOSO && this.tieneProductoCredito && (this.registro.cestadoactual == this.CESTADO_PROCESO_NEGOCIACION || this.registro.cestadoactual == this.CESTADO_PROCESO_CERRADO)) {
            this.mostrarLista = true;
        } else {
            this.encerarCoperacion();
        }
    }

    /** MUESTRA EL LISTADO DE CPF APERTURADO */
    mostrarLovOperacion(): void {

        this.lovOperacion.mfiltros.cpersona = this.registro.cpersona;
        this.lovOperacion.mfiltros.cestatus = 'VIG'; //FITRO PARA CUENTAS APERTURAS
        const fechaactual = this.fechaToInteger(this.fechaactual);
        const fechaingreso = this.fechaToInteger(new Date(Number(this.registro.fingreso)));
        this.lovOperacion.mfiltros.essolicitudnueva = 1;
        this.lovOperacion.mfiltrosesp.fapertura = `BETWEEN ${fechaingreso} AND ${fechaactual}`;
        this.lovOperacion.mfiltrosesp.csolicitud = `NOT IN (SELECT i.pk.csolicitud from TplaSolicitudRenovacion i WHERE i.pk.csolicitud = t.csolicitud)`;
        this.lovOperacion.mfiltrosesp.pk = `NOT IN (SELECT p.coperacion from ToProceso p WHERE p.coperacion = t.pk)`;
        if (!this.estaVacio(this.registro.cpersona)) {
            this.lovOperacion.showDialog();
            this.lovOperacion.consultar();
        } else {
            this.mostrarMensajeError("ESTA PERSONA NO SE HA REGISTRADO COMO SOCIO EN EL SISTEMA");
        }

    }

    /**Retorno de lov de operacion. */
    fijarLovOperacionSelec(reg: any): void {
        this.limpiarMensajes();
        //  this.existeAhorroProgramado = false;
        this.mcampos.coperacion = reg.registro.coperacion;
        this.registro.coperacion = reg.registro.coperacion;
        this.mcampos.csolicitud = reg.registro.csolicitud;
        this.mcampos.csucursalope = reg.registro.csucursal;
        this.mcampos.cagenciaope = reg.registro.cagencia;
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.mcampos.nmoneda = reg.registro.nmoneda;
        this.mcampos.fapertura = reg.registro.faper;
        // this.montooriginal = reg.registro.montooriginal
    }

    /**
     * Metodo que valida que si el seguimiento a guardar es NEGOCIACION y EXITOSO debe seleccionar la operacion
     * @returns boolean
     */
    public validarOperacion(): boolean {
        let debeValidarCoperacion = false;
        if (this.mostrarLista) {
            if (this.estaVacio(this.mcampos.coperacion)) {
                debeValidarCoperacion = true;
            }
        }
        return debeValidarCoperacion;
    }

    public encerarCoperacion() {
        this.mcampos.coperacion = null;
        this.mcampos.cmoneda = null;
        this.registro.coperacion = null;
    }

    public verificarDPFMostrar() {
        if (this.estaVacio(this.registro.cestadoactual)) {
            this.registro.cestadoactual = this.CESTADOINICIAL;
        }
        if (this.tran === 8 && this.finalizaRapido && this.tieneProductoCredito)
            this.mostrarLista = true;
        else {
            this.mostrarLista = false;
            this.encerarCoperacion();
        }
    }
}