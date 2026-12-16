import { Component, OnInit, AfterViewInit, ViewChild, ElementRef, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovCatalogosDetalleComponent } from '../../../../../generales/lov/catalogosdetalle/componentes/lov.catalogosDetalle.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { CardModule } from 'primeng/card';
import { ChipModule } from 'primeng/chip';
import { AccordionModule } from 'primeng/accordion';
import { SelectItem } from 'primeng/api';

@Component({
    selector: 'app-persona-balance',
    templateUrl: '_personaBalance.html',
    styles: [
        `
      .z-savings-account-border {
          border-bottom: 2px solid var(--primary-color);
          margin-bottom: 15px;
      }
    `
    ],
    standalone: true,
    imports: [SharedModule, LovCatalogosDetalleComponent, AccordionModule, ChipModule, CardModule]
})
export class PersonaBalanceComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(LovCatalogosDetalleComponent, { static: false })
    private lovCatalogosActivos: LovCatalogosDetalleComponent;

    @ViewChild('tblactivos', { static: false }) tblactivos: ElementRef;

    @ViewChild('tblpasivos', { static: false }) tblpasivos: ElementRef;

    @ViewChild('tblingresos', { static: false }) tblingresos: ElementRef;

    @ViewChild('tblegresos', { static: false }) tblegresos: ElementRef;

    private tipolovbalance = '';

    public totalactivos: number;

    public totalpasivos: number;

    public totalingresos: number;

    public totalegresos: number;

    public patrimonio: number;

    public ingresosnetos: number;

    private espostquery = false;

    /**
     * Variables para presentar los datos de la seccion No Productiva
     */
    mostrarActivos = false;
    mostrarPasivos = false;
    mostrarIngreso = false;
    mostrarEgresos = false;

    lnegocios: SelectItem[] = [];

    @Output() evento: EventEmitter<any> = new EventEmitter();

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TperBalance', 'BALANCE', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        super.eliminar();
        this.validarBalance();
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    // Inicia CONSULTA *********************
    consultar() {
        //    this.crearDtoConsulta();
        //    super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.secuencia', this.mfiltros, this.mfiltrosesp);
        consulta.cantidad = 1000;
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'nactivo', 'i.pk.ccatalogo=t.activoccatalogo and i.pk.cdetalle=t.activocdetalle and i.activo = 1 and i.clegal is not null');
        consulta.addSubquery('TgenCatalogoDetalle', 'activo', 'estaActivoActivo', 'i.pk.ccatalogo=t.activoccatalogo and i.pk.cdetalle=t.activocdetalle and i.activo = 1 and i.clegal is not null');
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'npasivo', 'i.pk.ccatalogo=t.pasivoccatalogo and i.pk.cdetalle=t.pasivocdetalle and i.activo = 1 and i.clegal is not null');
        consulta.addSubquery('TgenCatalogoDetalle', 'activo', 'estaActivoPasivo', 'i.pk.ccatalogo=t.pasivoccatalogo and i.pk.cdetalle=t.pasivocdetalle and i.activo = 1 and i.clegal is not null');
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'ningreso', 'i.pk.ccatalogo=t.ingresoccatalogo and i.pk.cdetalle=t.ingresocdetalle and i.activo = 1 and i.clegal is not null');
        consulta.addSubquery('TgenCatalogoDetalle', 'activo', 'estaActivoIngreso', 'i.pk.ccatalogo=t.ingresoccatalogo and i.pk.cdetalle=t.ingresocdetalle and i.activo = 1 and i.clegal is not null');
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'negreso', 'i.pk.ccatalogo=t.egresoccatalogo and i.pk.cdetalle=t.egresocdetalle and i.activo = 1 and i.clegal is not null');
        consulta.addSubquery('TgenCatalogoDetalle', 'activo', 'estaActivoEgreso', 'i.pk.ccatalogo=t.egresoccatalogo and i.pk.cdetalle=t.egresocdetalle and i.activo = 1 and i.clegal is not null');
        consulta.addSubquery('TgenCatalogoDetalle', 'clegal', 'clegalActivo', 'i.pk.ccatalogo=t.activoccatalogo and i.pk.cdetalle=t.activocdetalle and i.activo = 1 and i.clegal is not null');
        consulta.addSubquery('TgenCatalogoDetalle', 'clegal', 'clegalPasivo', 'i.pk.ccatalogo=t.pasivoccatalogo and i.pk.cdetalle=t.pasivocdetalle and i.activo = 1 and i.clegal is not null');
        consulta.addSubquery('TgenCatalogoDetalle', 'clegal', 'clegalIngreso', 'i.pk.ccatalogo=t.ingresoccatalogo and i.pk.cdetalle=t.ingresocdetalle and i.activo = 1 and i.clegal is not null');
        consulta.addSubquery('TgenCatalogoDetalle', 'clegal', 'clegalEgreso', 'i.pk.ccatalogo=t.egresoccatalogo and i.pk.cdetalle=t.egresocdetalle and i.activo = 1 and i.clegal is not null');

        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        if (resp.cod !== 'OK') {
            return;
        }

        this.espostquery = true;
        this.sumaTotalActivos(0);
        this.sumaTotalPasivos(0);
        this.sumaTotalIngresos(0);
        this.sumaTotalEgresos(0);
        this.espostquery = false;
        if (this.registro.descripcion !== null && this.registro.descripcion !== undefined)
            this.registro.descripcion = this.registro.descripcion.replace(/\\"/g, '"').replace(/\\'/g, "'");

    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.validarBalance()) {
            this.lmantenimiento = []; // Encerar Mantenimiento
            this.crearDtoMantenimiento();
            // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
            super.grabar();
        }
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }
    validarBalance() {
        super.limpiarMensajes();
        let validar = false;
        this.totalactivos = this.obtenerSumatoria(this.obtenerListaBalanceActivos());
        this.totalpasivos = this.obtenerSumatoria(this.obtenerListaBalancePasivos());
        this.totalingresos = this.obtenerSumatoria(this.obtenerListaBalanceIngresos());
        this.totalegresos = this.obtenerSumatoria(this.obtenerListaBalanceEgresos());
        this.patrimonio = this.totalactivos - this.totalpasivos;
        this.ingresosnetos = this.totalingresos - this.totalegresos;
        if (this.totalactivos >= this.totalpasivos) {
            validar = true;
        } else {
            this.mostrarMensajeError("TOTAL DE PASIVOS NO PUEDE SER MAYOR A LOS DE ACTIVOS")
            validar = false;
        }
        if (validar) {
            if (validar && this.totalingresos >= this.totalegresos) {
                validar = true;
            } else {
                validar = false;
                this.mostrarMensajeError("TOTAL DE GASTOS NO PUEDE SER MAYOR A LOS DE INGRESOS")
            }
        }
        this.evento.emit({ patrimonio: this.patrimonio, activo: this.totalactivos, pasivo: this.totalpasivos, ingreso: this.totalingresos, egreso: this.totalegresos });
        return validar;
    }

    public obtenerSumatoria(listaBalance) {
        let suma = 0;
        for (const i in listaBalance) {
            if (listaBalance.hasOwnProperty(i)) {
                const item = listaBalance[i];
                if (item !== undefined && !isNaN(item.monto)) {
                    suma += parseFloat(item.monto);
                }
            }
        }
        return suma;
    }

    public obtenerListaBalanceActivos(): any {
        const lbalanceactivos = [];
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                if (item !== undefined && !this.estaVacio(item.activocdetalle) && !this.estaVacio(item?.mdatos?.estaActivoActivo)) {
                    if (this.estaVacio(item.mdatos['permiteeditaractivos'])) {
                        item.mdatos['permiteeditaractivos'] = this.permiteSeleccionar(item.mdatos.clegalActivo, item.activoccatalogo, item.activocdetalle, item.descripcion);
                    }
                    lbalanceactivos.push(item);
                }
            }
        }
        return lbalanceactivos;
    }

    public obtenerListaBalancePasivos(): any {
        const lbalanceactivos = [];
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                if (item !== undefined && !this.estaVacio(item.pasivocdetalle) && !this.estaVacio(item?.mdatos?.estaActivoPasivo)) {
                    lbalanceactivos.push(item);
                }
            }
        }
        return lbalanceactivos;
    }

    public obtenerListaBalanceIngresos(): any {
        const lbalanceingresos = [];
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                if (item !== undefined && !this.estaVacio(item.ingresocdetalle) && !this.estaVacio(item?.mdatos?.estaActivoIngreso)) {
                    if (this.estaVacio(item.mdatos['permiteeditaringresos'])) {
                        item.mdatos['permiteeditaringresos'] = this.permiteSeleccionar(item.mdatos.clegalIngreso, item.ingresoccatalogo, item.ingresocdetalle, item.descripcion);
                    }
                    lbalanceingresos.push(item);
                }
            }
        }
        return lbalanceingresos;
    }

    public obtenerListaBalanceEgresos(): any {
        const lbalanceegresos = [];
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                if (item !== undefined && !this.estaVacio(item.egresocdetalle) && !this.estaVacio(item?.mdatos?.estaActivoEgreso)) {
                    lbalanceegresos.push(item);
                }
            }
        }
        return lbalanceegresos;
    }

    /**Muestra lov de catalogos activos */
    public mostrarLovCatalogosBalanceActivos(): void {
        super.limpiarMensajes();
        this.tipolovbalance = 'A';
        this.lovCatalogosActivos.mdesabilitaFiltros['pk_ccatalogo'] = true;
        this.lovCatalogosActivos.mfiltros.pk_ccatalogo = 220;
        this.lovCatalogosActivos.mfiltros.activo = 1;
        // this.lovCatalogosActivos.mfiltrosesp.clegal = "is not null";
        this.lovCatalogosActivos.consultar();
        this.lovCatalogosActivos.showDialog();
    }

    /**Muestra lov de catalogos pasivos */
    public mostrarLovCatalogosBalancePasivos(): void {
        super.limpiarMensajes();
        this.tipolovbalance = 'P';
        this.lovCatalogosActivos.mdesabilitaFiltros['pk_ccatalogo'] = true;
        this.lovCatalogosActivos.mfiltros.pk_ccatalogo = 221;
        this.lovCatalogosActivos.mfiltros.activo = 1;
        // this.lovCatalogosActivos.mfiltrosesp.clegal = "is not null";
        this.lovCatalogosActivos.consultar();
        this.lovCatalogosActivos.showDialog();
    }

    /**Muestra lov de catalogos ingresos */
    public mostrarLovCatalogosBalanceIngresos(): void {
        super.limpiarMensajes();
        this.tipolovbalance = 'I';
        this.lovCatalogosActivos.mdesabilitaFiltros['pk_ccatalogo'] = true;
        this.lovCatalogosActivos.mfiltros.pk_ccatalogo = 222;
        this.lovCatalogosActivos.mfiltros.activo = 1;
        // this.lovCatalogosActivos.mfiltrosesp.clegal = "is not null";
        this.lovCatalogosActivos.consultar();
        this.lovCatalogosActivos.showDialog();
    }

    /**Muestra lov de catalogos egresos */
    public mostrarLovCatalogosBalanceEgresos(): void {
        super.limpiarMensajes();
        this.tipolovbalance = 'E';
        this.lovCatalogosActivos.mdesabilitaFiltros['pk_ccatalogo'] = true;
        this.lovCatalogosActivos.mfiltros.pk_ccatalogo = 223;
        this.lovCatalogosActivos.mfiltros.activo = 1;
        // this.lovCatalogosActivos.mfiltrosesp.clegal = "is not null";
        this.lovCatalogosActivos.consultar();
        this.lovCatalogosActivos.showDialog();
    }

    /**Retorno de lov de catalogos del balance */
    public fijarLovCatalogosBalance(reg: any): void {
        if (reg.registro !== undefined) {
            if (this.validarDuplicados(reg)) {
                setTimeout(() => {
                    super.mostrarMensajeError(reg.registro.nombre + ' YA ESTA INGRESADO PREVIAMENTE ACTUALICE EL MONTO');
                }, 200);

                return;
            }
            if (!this.permiteSeleccionar(reg.registro.clegal, reg.registro.pk.ccatalogo, reg.registro.pk.cdetalle, this.registro.descripcion)) {
                setTimeout(() => {
                    super.mostrarMensajeError('TIENE NEGOCIOS REGISTRADOS, POR ESTE MOTIVO EL ITEM [' + reg.registro.nombre + '] SOLO ES DE LECTURA Y NO PUEDE SELECCIONARSE');
                }, 200);

                return;
            }
            this.crearNuevo();
            if (this.tipolovbalance === 'A') {
                this.registro.activoccatalogo = reg.registro.pk.ccatalogo;
                this.registro.activocdetalle = reg.registro.pk.cdetalle;
                this.registro.mdatos.nactivo = reg.registro.nombre;
                this.registro.mdatos.estaActivoActivo = reg.registro.activo;
                this.registro.mdatos.permiteeditaractivos = this.permiteSeleccionar(reg.registro.clegal, reg.registro.pk.ccatalogo, reg.registro.pk.cdetalle, this.registro.descripcion);
                setTimeout(() => {
                    const lista = this.tblactivos['el'].nativeElement.querySelectorAll('input:not([readonly])');
                    lista[lista.length - 1].focus();
                }, 0);
            } else if (this.tipolovbalance === 'P') {
                this.registro.pasivoccatalogo = reg.registro.pk.ccatalogo;
                this.registro.pasivocdetalle = reg.registro.pk.cdetalle;
                this.registro.mdatos.npasivo = reg.registro.nombre;
                this.registro.mdatos.estaActivoPasivo = reg.registro.activo;
                setTimeout(() => {
                    const lista = this.tblpasivos['el'].nativeElement.querySelectorAll('input:not([readonly])');
                    lista[lista.length - 1].focus();
                }, 0);
            } else if (this.tipolovbalance === 'I') {
                this.registro.ingresoccatalogo = reg.registro.pk.ccatalogo;
                this.registro.ingresocdetalle = reg.registro.pk.cdetalle;
                this.registro.mdatos.ningreso = reg.registro.nombre;
                this.registro.mdatos.estaActivoIngreso = reg.registro.activo;
                this.registro.mdatos.permiteeditaringresos = this.permiteSeleccionar(reg.registro.clegal, reg.registro.pk.ccatalogo, reg.registro.pk.cdetalle, this.registro.descripcion);
                setTimeout(() => {
                    const lista = this.tblingresos['el'].nativeElement.querySelectorAll('input:not([readonly])');
                    lista[lista.length - 1].focus();
                }, 0);
            } else if (this.tipolovbalance === 'E') {
                this.registro.egresoccatalogo = reg.registro.pk.ccatalogo;
                this.registro.egresocdetalle = reg.registro.pk.cdetalle;
                this.registro.mdatos.negreso = reg.registro.nombre;
                this.registro.mdatos.estaActivoEgreso = reg.registro.activo;
                setTimeout(() => {
                    const lista = this.tblegresos['el'].nativeElement.querySelectorAll('input:not([readonly])');
                    lista[lista.length - 1].focus();
                }, 0);
            }
            this.actualizar();
        }
    }

    public validarDuplicados(reg: any): boolean {
        // super.limpiarMensajes();
        // const cdetalle = reg.registro.pk.cdetalle;
        // let existe = false;
        // for (const i in this.lregistros) {
        //     if (this.lregistros.hasOwnProperty(i)) {
        //         const item = this.lregistros[i];
        //         if (this.tipolovbalance === 'A' && item !== undefined && !this.estaVacio(item.activocdetalle) && item.activocdetalle === cdetalle) {
        //             existe = true;
        //         }
        //         if (this.tipolovbalance === 'P' && item !== undefined && !this.estaVacio(item.pasivocdetalle) && item.pasivocdetalle === cdetalle) {
        //             existe = true;
        //         }
        //         if (this.tipolovbalance === 'I' && item !== undefined && !this.estaVacio(item.ingresocdetalle) && item.ingresocdetalle === cdetalle) {
        //             existe = true;
        //         }
        //         if (this.tipolovbalance === 'E' && item !== undefined && !this.estaVacio(item.egresocdetalle) && item.egresocdetalle === cdetalle) {
        //             existe = true;
        //         }
        //     }
        // }
        // return existe;
        return false;
    }

    private permiteSeleccionar(clegal: string, ccatalogo: number, cdetalle: string, descripcion: string): boolean {
        super.limpiarMensajes();

        if (this.lnegocios.length === 0) return true;

        // Si no tiene negocio le permite agregar, eliminar o editar cualquier item sin importar el grupo al que pertenezca.
        if (!this.estaVacio(descripcion) && descripcion.includes('INGRESOS NEGOCIO:')) {
            var existe = this.lnegocios.some(x => descripcion.includes(x.label));
            return !existe;
        };

        if (this.estaVacio(clegal)) return true;

        let lgrupos = ['ACTIVO_CORRIENTE', 'VENTAS'];

        let perteneceAlGrupo = lgrupos.includes(clegal);

        // Validacion especial para activos de Caja y Bancas, Cuentas por cobrar
        if (ccatalogo === 220 && (cdetalle === '2' || cdetalle === '3')) {
            perteneceAlGrupo = false;
        }

        if (ccatalogo === 222 && perteneceAlGrupo && this.estaVacio(descripcion)) {
            perteneceAlGrupo = false;
        }

        return !perteneceAlGrupo;
    }

    private getValorAnterior(valor: number) {
        if (this.estaVacio(valor) || valor.toString().length === 0 || valor === 0) {
            return 0;
        }
        let resp = (valor / 10).toString();
        if (resp.length > 1) {
            resp = resp.substring(0, resp.length - 1);
        }
        if (resp.indexOf('.') === -1) {
            resp = resp + '.00';
        }

        let b = resp.split(".")
        let d = b[1];
        if (d.length > 2) {
            d = b[1].substring(0, 2);
        }

        resp = b[0] + "." + d;
        return Number(resp);
    }

    public sumaTotalActivos(valor: number) {
        let valoranterior = 0;
        if (!this.espostquery) {
            valoranterior = this.getValorAnterior(valor);
        }
        super.limpiarMensajes();
        this.totalactivos = 0;
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                if (item !== undefined && !this.estaVacio(item.activocdetalle) && !isNaN(item.monto) && !this.estaVacio(item?.mdatos?.estaActivoActivo)) {
                    this.totalactivos += parseFloat(item.monto);
                }
            }
        }
        this.totalactivos = parseFloat(this.totalactivos.toFixed(2));

        if (!this.espostquery && this.totalpasivos > this.totalactivos) {
            setTimeout(() => {
                this.registro.monto = valoranterior;
                this.totalactivos -= valor;
                this.totalactivos += valoranterior;
                this.patrimonio = this.totalactivos - this.totalpasivos;
                super.mostrarMensajeError('ACTIVOS NO PUEDEN SER MENORES A LOS PASIVOS');
            }, 50);
        } else {
            this.patrimonio = this.totalactivos - this.totalpasivos;
        }
    }

    public sumaTotalPasivos(valor: number) {
        let valoranterior = 0;
        if (!this.espostquery) {
            valoranterior = this.getValorAnterior(valor);
        }
        super.limpiarMensajes();
        this.totalpasivos = 0;
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                if (item !== undefined && !this.estaVacio(item.pasivocdetalle) && !isNaN(item.monto) && !this.estaVacio(item?.mdatos?.estaActivoPasivo)) {
                    this.totalpasivos += parseFloat(item.monto);
                }
            }
        }
        this.totalpasivos = parseFloat(this.totalpasivos.toFixed(2));

        if (!this.espostquery && this.totalpasivos > this.totalactivos) {
            setTimeout(() => {
                this.registro.monto = valoranterior;
                this.totalpasivos -= valor;
                this.totalpasivos += valoranterior;
                super.mostrarMensajeError('PASIVOS NO PUEDEN SER MAYORES A LOS ACTIVOS');
                this.patrimonio = this.totalactivos - this.totalpasivos;
            }, 50);
        } else {
            this.patrimonio = this.totalactivos - this.totalpasivos;
        }


    }

    public sumaTotalIngresos(valor: number) {
        let valoranterior = 0;
        if (!this.espostquery) {
            valoranterior = this.getValorAnterior(valor);
        }
        super.limpiarMensajes();
        this.totalingresos = 0;
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                if (item !== undefined && !this.estaVacio(item.ingresocdetalle) && !isNaN(item.monto) && !this.estaVacio(item?.mdatos?.estaActivoIngreso)) {
                    this.totalingresos += parseFloat(item.monto);
                }
            }
        }
        this.totalingresos = parseFloat(this.totalingresos.toFixed(2));

        if (!this.espostquery && this.totalegresos > this.totalingresos) {
            setTimeout(() => {
                this.registro.monto = valoranterior;
                this.totalingresos -= valor;
                this.totalingresos += valoranterior;
                this.ingresosnetos = this.totalingresos - this.totalegresos;
                super.mostrarMensajeError('GASTOS NO PUEDEN SER MAYORES A LOS INGRESOS');
            }, 50);
        } else {
            this.ingresosnetos = this.totalingresos - this.totalegresos;
        }


    }

    public sumaTotalEgresos(valor: number) {
        let valoranterior = 0;
        if (!this.espostquery) {
            valoranterior = this.getValorAnterior(valor);
        }
        super.limpiarMensajes();
        this.totalegresos = 0;
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                if (item !== undefined && !this.estaVacio(item.egresocdetalle) && !isNaN(item.monto) && !this.estaVacio(item?.mdatos?.estaActivoEgreso)) {
                    this.totalegresos += parseFloat(item.monto);
                }
            }
        }
        this.totalegresos = parseFloat(this.totalegresos.toFixed(2));

        if (!this.espostquery && this.totalegresos > this.totalingresos) {
            setTimeout(() => {
                this.registro.monto = valoranterior;
                this.totalegresos -= valor;
                this.totalegresos += valoranterior;
                this.ingresosnetos = this.totalingresos - this.totalegresos;
                super.mostrarMensajeError('GASTOS NO PUEDEN SER MAYORES A LOS INGRESOS');
            }, 50);
        } else {
            this.ingresosnetos = this.totalingresos - this.totalegresos;
        }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaNegocios = super.crearConsulta('TperNegocio', 'Y', 't.nombrenegocio', { pk_cpersona: this.mcampos.cpersona }, {});
        consultaNegocios.cantidad = 100;
        this.addConsultaCatalogos('NEGOCIOS', consultaNegocios, this.lnegocios, super.llenaListaCatalogo, 'pk.cnegocio');

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        let lnegocios = resp.NEGOCIOS;
        if (lnegocios) {
            this.lnegocios = lnegocios.map(item => ({ label: item.nombrenegocio, value: item.pk.cnegocio }));
        }
    }

}