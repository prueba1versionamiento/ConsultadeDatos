import { AfterViewInit, Component, Input, OnInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { LovCatalogoProductosComponent } from "@cima/modulos/personas/lov/catalogoproductos/componentes/lov.catalogoProductos.component";
import { PersonaItemsProduccionComponent } from "./_personaItemProduccion.component";
import { SharedModule } from "@cima/util/shared/shared.module";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { Consulta } from "@cima/libreria/servicios/cima-lib-dto.component";
import { DividerModule } from "primeng/divider";
import { AccordionModule } from "primeng/accordion";
import { CardModule } from "primeng/card";
import { ChipModule } from "primeng/chip";

@Component({
    selector: 'app-persona-produccion',
    templateUrl: '_personaProduccion.html',
    styles: [
        `
          .z-savings-account-border {
              border-bottom: 2px solid var(--primary-color);
              margin-bottom: 15px;
          }
        `
    ],
    imports: [SharedModule, PersonaItemsProduccionComponent, AccordionModule, ChipModule, CardModule, DividerModule, LovCatalogoProductosComponent]
})
export class PersonaProduccionComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(LovCatalogoProductosComponent, { static: false })
    private lovCatalogoProductos: LovCatalogoProductosComponent;

    @ViewChild(PersonaItemsProduccionComponent, { static: true })
    personaItemsProduccionComponent: PersonaItemsProduccionComponent;

    @Input() gastos: BaseComponent;

    /**
     * Variables para presentar los datos de la seccion COMERCIALIZACION
     */
    mostrarProduccion = false;

    totalesVentaPorNegocio: Record<number, number> = {};
    totalesCostosPorNegocio: Record<number, number> = {};
    totalesUtilidadPorNegocio: Record<number, number> = {};

    lregistrosFiltrados: any[] = [];

    @Input()
    lnegocios: any[] = [];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TperProduccion', 'TPERPRODUCCION', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.pk.cpersona = this.mfiltros.pk_cpersona;
        this.registro.pk.cnegocio = this.mcampos.cnegocio;
        this.registro.mesventa = this.eliminarDiadeLaFecha(this.fechaToInteger(new Date()));
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        super.eliminar();
        //Cuando se elimina un padre se debe borrar todos los hijos del padre

        this.personaItemsProduccionComponent.lregistros.forEach(element => {
            if (element.pk.producto === this.registro.pk.producto && element.pk.ctipoitem === this.registro.pk.ctipoitem && element.pk.cnegocio === this.registro.pk.cnegocio) {
                this.personaItemsProduccionComponent.selectRegistro(element);
                this.personaItemsProduccionComponent.eliminar();
            }
        });

        this.procesoSumatoria();
        this.filtrarRegistrosPorNegocio(this.mcampos.cnegocio);
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    // Inicia CONSULTA *********************
    consultar() {
        // No existe para el padre
        //Se coonsulta para los hijos

    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TperCatalogoProductos', 'nombre', 'nombreProducto', 'i.pk.producto=t.pk.producto and i.pk.ctipoitem=t.pk.ctipoitem and i.pk.cpersona=t.pk.cpersona');
        consulta.addSubquery('TperCatalogoProductos', 'unidad', 'unidad', 'i.pk.producto=t.pk.producto and i.pk.ctipoitem=t.pk.ctipoitem and i.pk.cpersona=t.pk.cpersona');
        consulta.cantidad = 10;
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        if (resp.cod !== 'OK') {
            return;
        }

        this.procesoSumatoria();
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

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }
    // Fin MANTENIMIENTO *********************

    /**Retorno de lov de catalogos del producto */
    fijarLovCatalogoProduccion(reg: any) {
        if (reg.registro !== undefined) {
            if (this.validarDuplicados(reg)) {
                setTimeout(() => {
                    super.mostrarMensajeError(reg.registro.nombre + ' YA ESTA INGRESADO PREVIAMENTE ACTUALICE EL MONTO');
                }, 200);

                return;
            }
            this.crearNuevo();
            this.registro.pk.producto = reg.registro.pk.producto;
            this.registro.pk.ctipoitem = reg.registro.pk.ctipoitem;
            this.registro.mdatos.nombreProducto = reg.registro.nombre;
            this.registro.mdatos.unidad = reg.registro.unidad;
            this.actualizar();
            this.filtrarRegistrosPorNegocio(this.mcampos.cnegocio);

        }
    }

    agregarNuevaProduccion() {
        super.limpiarMensajes();
        this.lovCatalogoProductos.mfiltros.pk_cpersona = this.mfiltros.pk_cpersona;
        this.lovCatalogoProductos.mfiltros.pk_ctipoitem = 'T';
        this.lovCatalogoProductos.consultar();
        this.lovCatalogoProductos.showDialog();
    }

    eliminarDiadeLaFecha(date: number | null): number | null {
        if (date === null) {
            return null;
        }

        // Convert the number to a string
        const dateString = date.toString();

        // Extract the month and day parts
        const yearMonthString = dateString.slice(0, 6);

        return parseInt(yearMonthString, 10);
    }

    procesoSumatoria() {
        this.totalesVentaPorNegocio = {};
        this.totalesCostosPorNegocio = {};
        this.totalesUtilidadPorNegocio = {};

        this.lnegocios.forEach(item => {
            const lproduccion = this.lregistros.filter(a => a.pk.cnegocio === item.pk.cnegocio);
            const totalVentas = this.obtenerSumatoriaVentas(lproduccion);
            this.totalesVentaPorNegocio[item.pk.cnegocio] = totalVentas;

            const { totalCostos, totalUtilidad } = this.procesoCostoProduccion(lproduccion, item.pk.cnegocio, totalVentas);
            this.totalesCostosPorNegocio[item.pk.cnegocio] = totalCostos;
            this.totalesUtilidadPorNegocio[item.pk.cnegocio] = totalUtilidad;
        });

    }

    procesoCostoProduccion(lproduccion: any[], cnegocio: number, totalVentas: number) {
        let sumaCostos = lproduccion
            .map((item: any) => {
                return this.procesoSumatoriaItems(item, cnegocio);
            }).reduce((acc, item) => {
                return acc + item.mdatos.costoProduccion;
            }, 0);
        return {
            totalCostos: sumaCostos,
            totalUtilidad: totalVentas - sumaCostos
        }
    }

    procesoSumatoriaItems(regItem: any, cnegocio: number): any {
        let suma = this.personaItemsProduccionComponent.lregistros
            .filter(item => item !== undefined && !isNaN(item.cantidad) && !isNaN(item.costounitario)
                && item.pk.producto === regItem.pk.producto && item.pk.cnegocio === cnegocio)
            .map(item => {
                item.valor = item.cantidad * item.costounitario;
                return item;
            })
            .reduce((acc, item) => {
                return acc + item.valor;
            }, 0);

        regItem.mdatos.costoProduccion = suma;
        regItem.costounitario = (regItem.mdatos.costoProduccion / regItem.cantidad);
        regItem.mdatos.utilidad = (regItem.cantidad * regItem.valor) - regItem.mdatos.costoProduccion;
        return regItem;
    }

    obtenerSumatoriaVentas(listaBalance: any[]) {
        return listaBalance.filter(item => !isNaN(item.cantidad) && !isNaN(item.valor)).reduce((acc, item) => {
            const monto: number = item.cantidad * item.valor;
            return acc + monto;
        }, 0);
    }

    listaItemsProduccion(regItem: any) {
        return this.personaItemsProduccionComponent.lregistros.filter(item => !this.estaVacio(item.pk) && !this.estaVacio(item.pk.producto) && item.pk.producto === regItem.pk.producto && item.pk.cnegocio === regItem.pk.cnegocio);
    }

    agregarNuevItemProduccion(regItemDetalle: any) {
        this.personaItemsProduccionComponent.mcampos.pk_producto = regItemDetalle.pk.producto;
        this.personaItemsProduccionComponent.mcampos.pk_ctipoitem = regItemDetalle.pk.ctipoitem;
        this.personaItemsProduccionComponent.mcampos.pk_cnegocio = regItemDetalle.pk.cnegocio;
        this.personaItemsProduccionComponent.agregarNuevaProduccion();
    }

    cerrarDialogo() {

        //Validaciones de campos
        this.limpiarMensajes();
        const registrosInvalidos = this.lregistros.some(reg => !reg.cantidad || !reg.valor);
        if (registrosInvalidos) {
            this.mostrarMensajeError('Por favor, complete todos los campos requeridos.');
        } else {
            const registrosDetalleInvalidos = this.personaItemsProduccionComponent.lregistros.some(reg => !reg.cantidad || !reg.costounitario)
            if (registrosDetalleInvalidos) {
                this.mostrarMensajeError('Por favor, complete todos los campos requeridos del detalle de cada producto.');
            } else {
                this.procesoSumatoria();
                this.mostrarProduccion = false;
            }
        }
    }

    public validarDuplicados(reg: any): boolean {
        super.limpiarMensajes();
        const producto = reg.registro.pk.producto;
        const ctipoitem = reg.registro.pk.ctipoitem;

        let existe = false;
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                if (item !== undefined && !this.estaVacio(item?.pk?.producto) && item?.pk?.producto === producto && !this.estaVacio(item?.pk?.ctipoitem) && item?.pk?.ctipoitem === ctipoitem) {
                    existe = true;
                }
            }
        }
        return existe;
    }

    validarNumero(event: any) {
        const charCode = (event.which) ? event.which : event.keyCode;

        // Permitir solo números y evitar caracteres especiales
        if (charCode < 48 || charCode > 57) {
            event.preventDefault();
        }
    }

    // Evento al dar click en el card del negocio
    onTap(negocioItem: any) {
        this.mostrarProduccion = true;
        this.filtrarRegistrosPorNegocio(negocioItem.pk.cnegocio);
    }

    filtrarRegistrosPorNegocio(cnegocio: number) {
        this.mcampos.cnegocio = cnegocio;
        this.lregistrosFiltrados = this.lregistros.filter(a => a.pk.cnegocio === cnegocio);
    }

    // Para logica de gastos
    onTapGasto(negocioItem: any) {
        this.gastos['onTap'](negocioItem);
    }

}
