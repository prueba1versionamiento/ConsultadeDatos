import { Component, OnInit, AfterViewInit, ViewChild, Input, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { ProductoFactGastoDiferidoComponent } from './_productoFactGastoDiferido.component';
import { NgForm } from '@angular/forms';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-operacion-gastos-diferidos',
    templateUrl: '_operacionGastoDiferido.html',
    standalone: true,
    imports: [SharedModule, ProductoFactGastoDiferidoComponent]
})
export class OperacionGastoDiferidoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('lovproductos', { static: false })
    public lovproductos: ProductoFactGastoDiferidoComponent;

    lmetodosdepreciacion: SelectItem[] = [{ label: '...', value: null }];

    lfrecuenciaAux: any[] = [];

    lfrecuencia: SelectItem[] = [{ label: '...', value: null }];

    lsucursales: SelectItem[] = [{ label: '...', value: null }];

    lagencias: SelectItem[] = [{ label: '...', value: null }];

    public lagenciastotal: SelectItem[] = [];

    lareas: SelectItem[] = [{ label: '...', value: null }];

    lmonedas: SelectItem[] = [{ label: '...', value: null }];

    public lventanillastotal: any = [];
    public lventanillas: SelectItem[] = [{ label: "...", value: null }];

    @Input() factura: BaseComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TgadOperacion', 'TGADOPERACION', false, false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
    }

    ngAfterViewInit() {
        this.mcampos.camposfecha.finiciodepreciacion = null;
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
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'N', 't.nombre', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenTipoProducto', 'nombre', 'ntipoactivo', 'i.pk.cmodulo=t.cmodulo and i.pk.cproducto=t.cproducto and i.pk.ctipoproducto=t.ctipoproducto');
        consulta.addSubquery('TgadTipoProducto', 'ctipoproductocampo', 'ctipoproductocampo', 'i.pk.cmodulo=t.cmodulo and i.pk.cproducto=t.cproducto and i.pk.ctipoproducto=t.ctipoproducto');

        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

        if (resp.cod !== 'OK') {
            return;
        }


    }

    grabar(): void {
        this.actualizar();
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }

    mostrarLovTipoActivo(): void {
        this.fijarFiltrosProducto();
        this.lovproductos.consultar();
    }

    fijarFiltrosProducto() {
        this.lovproductos.mfiltrosigual.pk_cmodulo = this.mcampos.cmodulo;
        this.lovproductos.mfiltrosigual.pk_cproducto = this.mcampos.cproducto;
        this.lovproductos.mfiltrosigual.pk_ctipoproducto = this.mcampos.ctipoproducto;
    }

    fijarLovTipoActivo(reg: any): void {
        if (!this.estaVacio(reg.registro)) {
            this.crearNuevoRegistro(reg);
        }
    }

    public cambiarSucursal(csucursal: any) {
        if (this.estaVacio(csucursal)) {
            this.registro.csucursal = null;
            return;
        }

        this.registro.mdatos.nsucursal = this.lsucursales.find(x => x.value === csucursal)?.label;

        this.fijarListaAgencias(Number(csucursal));
    }

    fijarListaAgencias(csucursal: any) {
        this.lagencias = [];
        this.lagencias.push({ label: '...', value: null });
        for (const i in this.lagenciastotal) {
            if (this.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.lagenciastotal[i];
                if (reg !== undefined && reg.pk.csucursal === csucursal) {
                    this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
                }
            }
        }
        this.registro.cagencia = this.lagencias?.[1]?.value;
        this.registro.mdatos.nagencia = this.lagencias?.[1]?.label;

        if (!this.estaVacio(this.registro.csucursal) && !this.estaVacio(this.registro.cagencia)) {
            this.fijasVentanillas(this.registro.csucursal, this.registro.cagencia);
        }
    }

    fijasVentanillas(csucursal: any, cagencia: any) {
        const ccompania = this.appService.dtoServicios.mradicacion.ccompania;

        this.lventanillas = [
            ...this.lventanillastotal
                .filter((reg: any) => reg?.pk?.csucursal === csucursal && reg?.pk?.cagencia === cagencia && reg?.pk?.ccompania === ccompania) // Filtrar por sucursal
                .map((reg: any) => ({ label: reg.nombre, value: reg.pk.cventanillaextension })) // Transformar al formato deseado
        ];

    }

    cambiarArea(carea: any) {
        if (this.estaVacio(carea)) {
            this.registro.carea = null;
            return;
        }

        this.registro.mdatos.narea = this.lareas.find(x => x.value === carea)?.label;
    }

    // cambiaTipoFecha() {
    //     if (this.registro.cdetallefechadeprec === 'FC') {
    //         this.registro.finiciodepreciacion = null;
    //         this.registro.mdatos.finiciodepreciacion = null;
    //     } else {
    //         const fcompra = new Date(this.registro.mdatos.fcompra);

    //         if (fcompra.getDate() <= 15) {
    //             // Si el día es entre 1 y 15, poner el día 15 del mismo mes
    //             this.registro.mdatos.finiciodepreciacion = new Date(fcompra.getFullYear(), fcompra.getMonth(), 15);
    //         } else {
    //             // Si el día es mayor a 15, poner el día 15 del mes siguiente
    //             this.registro.mdatos.finiciodepreciacion = new Date(fcompra.getFullYear(), fcompra.getMonth() + 1, 15);
    //         }
    //     }
    // }

    crearNuevoRegistro(reg: any) {
        super.crearNuevo();
        console.log('reg', this.factura.registro);
        this.registro.ccatalogometododeprec = 9373;
        this.registro.ccatalogofechadeprec = 9374;
        this.registro.csucursal = this.lsucursales.length > 1 ? this.lsucursales[1].value : null;
        this.cambiarSucursal(this.registro.csucursal);
        this.registro.factura = this.factura.registro.pk.cfacturacompra;
        this.registro.carea = this.lareas.length > 1 ? this.lareas[1].value : null;
        this.registro.mdatos.narea = this.lareas.length > 1 ? this.lareas[1].label : null;
        this.registro.cmoneda = this.lmonedas.length > 1 ? this.lmonedas[1].value : null;
        this.registro.cpersonaproveedor = this.factura.registro.cpersonaproveedor;
        this.registro.mdatos.nproveedor = this.factura.registro.mdatos.npersona;
        // this.registro.fcompra = this.fechaToInteger(new Date(Number(this.factura.registro.fingreso)));
        // const date = new Date(Number(this.factura.registro.fingreso));

        this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.cmodulo = reg.registro.pk.cmodulo;
        this.registro.cproducto = reg.registro.pk.cproducto;
        this.registro.ctipoproducto = reg.registro.pk.ctipoproducto;

        this.registro.mdatos.ntipoactivo = reg.registro.nombre;
        this.registro.mesesvidautil = null;

        this.registro.cdetallemetododeprec = reg.registro.mdatos.cdetallemetododeprec;
        this.registro.cdetallefechadeprec = reg.registro.mdatos.cdetallefechadeprec;

        // this.indicarElPrimerRegistro(reg);

        if (!this.mcampos.esdevengodiario) {
            const fcontable = this.integerToDate(Number(this.appService.dtoServicios.mradicacion.fcontable));
            this.registro.mdatos.fcompra = fcontable;
            this.registro.fcompra = this.fechaToInteger(this.registro.mdatos.fcompra);

            const mesesvidautil = reg.registro.mdatos.mesesvidautil;
            this.registro.mesesvidautil = mesesvidautil === 0 ? null : mesesvidautil;
            this.registro.mdatos.mesesvidautil = mesesvidautil;
        }

        this.registro.valorcompra = this.mcampos.total;

        this.mostrarDialogoGenerico = true;
    }

    setearFechaInicioAmor(value) {
        const fcompra = this.registro.mdatos.fcompra;
        if (this.estaVacio(fcompra)) {
            return;
        }

        this.registro.mdatos.ffindepreciacion = null;

        if (this.mcampos.esdevengodiario) {
            this.registro.mesesvidautil = null;
        }

        if (value === 4 && !this.mcampos.esdevengodiario) {

            let finicio: Date;

            if (fcompra.getDate() <= 15) {
                // Si el día es entre 1 y 15, poner el día 15 del mismo mes
                finicio = new Date(fcompra.getFullYear(), fcompra.getMonth(), 15);
            } else {
                // Si el día es mayor a 15, poner el día 15 del mes siguiente
                finicio = new Date(fcompra.getFullYear(), fcompra.getMonth() + 1, 15);
            }

            // Asegurarse que no coincida con fecha de compra ni sea menor o igual
            if (finicio <= fcompra || this.fechasIguales(finicio, fcompra)) {
                // Mover al mes siguiente
                finicio = new Date(finicio.getFullYear(), finicio.getMonth() + 1, 15);
            }

            this.registro.mdatos.finiciodepreciacion = finicio;
        } else {
            this.registro.mdatos.finiciodepreciacion = new Date(fcompra);
        }

    }

    // Función de ayuda para comparar fechas sin horas
    fechasIguales(fecha1: Date, fecha2: Date): boolean {
        return fecha1.getFullYear() === fecha2.getFullYear() &&
            fecha1.getMonth() === fecha2.getMonth() &&
            fecha1.getDate() === fecha2.getDate();
    }

    armarFrecuenciaMensual() {
        this.lfrecuencia = [];
        this.lfrecuencia.push({ label: '...', value: null });
        if (this.mcampos.esdevengodiario) {
            this.lfrecuenciaAux.forEach((reg) => {
                this.lfrecuencia.push({ label: reg.label, value: reg.value });
            });
        } else {
            this.lfrecuenciaAux.filter((reg) => reg.value === 4)
                .forEach((reg) => {
                    this.lfrecuencia.push({ label: reg.label, value: reg.value });
                });
        }
    }

    actualizaFinicioAmor() {
        setTimeout(() => {
            const fcontable = this.integerToDate(Number(this.appService.dtoServicios.mradicacion.fcontable));
            if (this.registro.mdatos.fcompra > fcontable) {
                this.registro.mdatos.fcompra = null;
                this.mostrarMensajeError('LA FECHA DE COMPRA NO PUEDE SER MAYOR A LA FECHA CONTABLE');
                return;
            }
        }, 0);

        this.registro.fcompra = this.fechaToInteger(this.registro.mdatos.fcompra);

        this.registro.mdatos.finiciodepreciacion = null;

        if (!this.mcampos.esdevengodiario) {
            if (this.lfrecuencia.length > 1) {
                this.registro.cfrecuenciadeprec = this.lfrecuencia[1].value;
                this.setearFechaInicioAmor(this.registro.cfrecuenciadeprec);
            }
        } else {
            this.registro.mdatos.finiciodepreciacion = new Date(this.registro.mdatos.fcompra);
        }
    }

    verificarFechaMayorAcompra() {
        setTimeout(() => {
            if (this.mcampos.esdevengodiario) {
                if (this.registro.mdatos.finiciodepreciacion < this.registro.mdatos.fcompra) {
                    this.mostrarMensajeError('LA FECHA DE INICIO DE DEPRECIACIÓN NO PUEDE SER MENOR A LA FECHA DE COMPRA');
                    this.registro.mdatos.finiciodepreciacion = null;
                }
                return;
            }

            if (this.registro.mdatos.finiciodepreciacion <= this.registro.mdatos.fcompra) {
                this.mostrarMensajeError('LA FECHA DE INICIO DE DEPRECIACIÓN NO PUEDE SER MENOR O IGUAL A LA FECHA DE COMPRA');
                this.registro.mdatos.finiciodepreciacion = null;
            }
        }, 0);
    }

    verificarFechaFinNoSeaMayorFcontable() {
        setTimeout(() => {

            const fcontable = this.integerToDate(Number(this.appService.dtoServicios.mradicacion.fcontable));
            if (this.registro.mdatos.ffindepreciacion <= fcontable) {
                this.registro.mdatos.ffindepreciacion = null;
                this.mostrarMensajeError('LA FECHA DE FIN DE AMORTIZACIÓN DEBE SER MAYOR A LA FECHA CONTABLE');
            }
        }, 0);
    }

}
