import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovTransaccionesComponent } from '../../lov/transacciones/componentes/lov.transacciones.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-serv-finan-basicos',
  templateUrl: 'serviciosFinancieros.html',
  standalone: true,
  imports: [SharedModule, LovTransaccionesComponent],
})
export class ServiciosFinancierosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;
  @ViewChild(LovTransaccionesComponent, { static: false })
  private lovtransacciones: LovTransaccionesComponent;

  public lmodulos: SelectItem[] = [{ label: '...', value: null }];
  public lproducto: SelectItem[] = [{ label: '...', value: null }];
  private lproductototal = []; // Contien todos los productos de todos los modulos para evitar varias consultas a la base.
  public ltipoproducto: SelectItem[] = [{ label: '...', value: null }];
  private ltipoproductototal: SelectItem[] = [{ label: '...', value: null }];
  public lcanales: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TgenServicioFinanciero', 'SERVFINAN', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }

  crearNuevo() {
    if (this.mfiltros.ccanal === undefined) {
      super.mostrarMensajeError('SELECCIONE UN CANAL PARA CREAR UN SERVICIO FINANCIERO BÁSICO');
      return;
    }
    if (this.mfiltros.ctipoproducto === undefined) {
      super.mostrarMensajeError('SELECCIONE UN TIPO DE PRODUCTO PARA CREAR UN SERVICIO FINANCIERO BÁSICO');
      return;
    }
    super.crearNuevo();
    this.registro.ccanal = this.mfiltros.ccanal;
    this.registro.cmodulo = this.mfiltros.cmodulo;
    this.registro.cproducto = this.mfiltros.cproducto;
    this.registro.ctipoproducto = this.mfiltros.ctipoproducto;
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.cservicio', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenTransaccion', 'nombre', 'ntransaccion', 'i.pk.ctransaccion = t.ctransaccion and i.pk.cmodulo = t.cmodulo ');
    consulta.cantidad = 500;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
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

  public cambiarCanal() {
    if (this.mfiltros.ctipoproducto !== undefined) {
      this.consultar();
    }

  }

  // Filtra productos asociados a un modulo.
  public filtrarProducto(cmodulo: any) {
    const lp = [];
    this.lproducto = [];
    this.lregistros = [];
    for (const i in this.lproductototal) {
      if (this.lproductototal.hasOwnProperty(i)) {
        const prod: any = this.lproductototal[i];
        if (prod.pk.cmodulo === cmodulo) {
          lp.push(prod);
        }
      }
    }
    this.llenaListaCatalogo(this.lproducto, lp, 'pk.cproducto');
    this.mfiltros.cproducto = null;
    this.mfiltros.ctipoproducto = null;
  }

  // Filtra tipo productos asociados a un modulo y producto.
  public filtrarTipoProducto(cproducto: any) {
    const ltp = [];
    this.ltipoproducto = [];
    for (const i in this.ltipoproductototal) {
      if (this.ltipoproductototal.hasOwnProperty(i)) {
        const tprod: any = this.ltipoproductototal[i];
        if (tprod.pk.cmodulo === this.mfiltros.cmodulo && tprod.pk.cproducto === cproducto) {
          ltp.push(tprod);
        }
      }
    }
    this.llenaListaCatalogo(this.ltipoproducto, ltp, 'pk.ctipoproducto');
    this.mfiltros.ctipoproducto = null;
    if (ltp.length > 0) {
      this.mfiltros.ctipoproducto = ltp[0].pk.cproducto;
      this.consultar();
    }
  }

  /**Muestra lov de transacciones */
  mostrarLovTransacciones(): void {
    this.lovtransacciones.showDialog();
  }


  /**Retorno de lov de transacciones. */
  fijarLovTransaccionesSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.mdatos.ntransaccion = reg.registro.nombre;
      this.registro.cmodulotrans = reg.registro.pk.cmodulo;
      this.registro.ctransaccion = reg.registro.pk.ctransaccion;
    }
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const cCanal = super.crearConsulta('TgenCanales', 'Y', 't.nombre', {}, {});
    cCanal.cantidad = 100;
    this.addConsultaCatalogos('CANAL', cCanal, this.lcanales, super.llenaListaCatalogo, 'pk', null, false);

    const cModulo = super.crearConsulta('TgenModulo', 'Y', 't.nombre', { activo: true }, { pk: 'in(5, 6, 7)' });
    cModulo.cantidad = 100;
    this.addConsultaCatalogos('MODULO', cModulo, this.lmodulos, super.llenaListaCatalogo, 'pk');

    const cProd = super.crearConsulta('TgenProducto', 'Y', 't.nombre', {}, { pk_cmodulo: 'in(5, 6, 7)' });
    cProd.cantidad = 200;
    this.addConsultaCatalogos('PROD', cProd, this.lproductototal, this.llenarProducto, 'pk.cproducto', this.componentehijo, false);

    const cTipoProd = super.crearConsulta('TgenTipoProducto', 'Y', 't.nombre', { activo: true }, { pk_cmodulo: 'in(5, 6, 7)' });
    cTipoProd.cantidad = 200;
    this.addConsultaCatalogos('TIPOPROD', cTipoProd, this.ltipoproductototal, this.llenarTipoProducto, 'pk.csucursal', this.componentehijo, false);


    this.ejecutarConsultaCatalogos();
  }

  public llenarProducto(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    componentehijo.lproductototal = pListaResp;
  }

  public llenarTipoProducto(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    componentehijo.ltipoproductototal = pListaResp;
  }
}
