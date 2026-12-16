import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { Component, OnInit, AfterViewInit, ViewChild, EventEmitter, Output, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-prodfinancieros-cons',
  templateUrl: 'productosfinancierosConsulta.html',
  standalone: true,
  imports: [SharedModule, JasperModule],
})
export class ProductosFinancierosConsultaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('tbldenomina', { static: false }) tbldenomina: ElementRef;

  @ViewChild('repboveda', { static: false })
  public repboveda: JasperComponent;

  @Output() eventoCliente = new EventEmitter();

  public lmoneda: SelectItem[] = [{ label: '...', value: null }];
  public lventanilla: SelectItem[] = [{ label: '...', value: null }];
  public lventanillatotal: SelectItem[] = [{ label: '...', value: null }];
  public nsucursal: string;
  public nagencia: any;
  public totalN: number;
  public espromeringreso = true;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  public lagencias: SelectItem[] = [{ label: '...', value: null }];
  public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    // la tabla TcajBovedaDenominacion, se crea al crear la boveda por sucursal en la transaccion 4-100
    super(router, appService, 'TProProductosFinancieros', 'PRODUCTOSFINANCIEROS', false, true); // true cuendo es pk compuesto
    this.componentehijo = this;
    this.nsucursal = this.appService.dtoServicios.mradicacion.nsucursal;
    this.nagencia = this.appService.dtoServicios.mradicacion.nagencia;
    //super(router, appService, 'TProProductosFinancieros', 'PRODUCTOSFINANCIEROS', false, false);
    this.componentehijo = this;
  }

  tiposOpciones = [
    { label: 'Todos', value: 'TODOS' },
    { label: 'Ahorro', value: 'AHORRO' },
    { label: 'Crédito', value: 'CREDITO' },
    { label: 'Inversión', value: 'INVERSION' }
  ];

  estadosOpciones = [
    { label: 'Todos', value: 'TODOS' },
    { label: 'Activo', value: 'ACTIVO' },
    { label: 'Inactivo', value: 'INACTIVO' }
  ];

  ngOnInit() {
    super.init(this.formFiltros);
    // Valores iniciales de los p-select del HTML
    this.mfiltros.tipoproducto = 'TODOS';
    this.mfiltros.estado = 'TODOS';
  }

  ngAfterViewInit() {
    // Ejecuta la consulta automáticamente al abrir la pantalla
    this.consultar();
  }

  cancelar() {
    super.cancelar();
  }


  // Inicia CONSULTA *********************
  consultar() {
    if (!this.validaFiltrosConsulta()) {
      return;
    }

    // Envía el código de consulta y los filtros al método ejecutar(RqConsulta rq) en Java
    this.rqConsulta.CODIGOCONSULTA = 'CONSULTARPRODFINANCIEROS';
    this.rqConsulta.mdatos.tipoproducto = this.mfiltros.tipoproducto;
    this.rqConsulta.mdatos.estado = this.mfiltros.estado;

    super.consultar();
  }

  validaFiltrosConsulta(): boolean {
    //if (this.estaVacio(this.mfiltros.tipoproducto) || this.estaVacio(this.mfiltros.estado)) {
    if (this.estaVacio(this.mfiltros.tipoproducto)) {
      this.mostrarMensajeError('DEBE SELECCIONAR TIPO DE PRODUCTO Y ESTADO');
      return false;
    }
    return true;
  }

  /*ejecutarConsultaProducto() {
    // Limpiamos mensajes previos y preparamos el RqConsulta
    this.rqConsulta.CODIGOCONSULTA = 'CONSULTARPRODFINANCIEROS';
    this.rqConsulta.mdatos.tipoproducto = this.mfiltros.tipoproducto;
    this.rqConsulta.mdatos.estado = this.mfiltros.estado;

    // Ejecuta la petición al backend hacia com.flip.modulos.persona.comp.consulta.ofi.ConsultaDatosFinancieros
    this.msgs = [];
    this.appService.ejecutarConsultaPorCodigo(this.getRequestConsulta('C'), this.respuestacore, this.mensajecore);
  }*/

  /** Se llama automáticamente luego de ejecutar la consulta en el core */
  public postQuery(resp: any) {
    if (resp.cod === 'OK') {
      // Lee la lista que pusiste en rq.getResponse().put("PRODUCTOSFINANCIEROS", listaProductos)
      this.lregistros = resp.PRODUCTOSFINANCIEROS || resp.mdatos?.PRODUCTOSFINANCIEROS || [];
    }
  }
  // Fin CONSULTA *********************

  ejecutarConsultaPorCodigo() {

  }
}



/*ngOnInit() {
  super.init(this.formFiltros);
  //this.consultarCatalogos();
}*/

/*ngAfterViewInit() {
}*/

/*crearNuevo() {// primero crea un registro
}

cBovedaParaFiltro(): string {
  const filtro = 'BOV-' + this.mcampos.csucursal + '-' + this.mcampos.cagencia + '-USD-' + this.mcampos.cventanilla;
  return filtro;
}

actualizar() { // Cuando doy confirmar se ejecuta
}

eliminar() {
}

// Inicia CONSULTA *********************
consultar() {
  //this.crearDtoConsulta();
  super.consultar();
}

public crearDtoConsulta(): Consulta {
  this.fijarFiltrosConsulta();
  const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cboveda, t.pk.cdenominacion', this.mfiltros, this.mfiltrosesp);
  consulta.cantidad = 20;
  consulta.addFiltro('pk.cboveda', this.cBovedaParaFiltro());
  consulta.addSubquery('TgenMoneda', 'nombre', 'nombreMoneda', 'i.pk = t.pk.cmoneda');
  consulta.addSubqueryPorSentencia('select td.nombre from TcajTipoDenominacion td, TcajDenominacion d where td.pk = d.ctipodenominacion and d.pk.cdenominacion = t.pk.cdenominacion', 'ndenominacion');
  this.addConsulta(consulta);
  return consulta;
}

private fijarFiltrosConsulta() {
}

validaFiltrosConsulta(): boolean {
  if (this.estaVacio(this.mcampos.csucursal) || this.estaVacio(this.mcampos.cagencia)) {
    return false;
  }
  return true;
}

fijarLovPersonasSelect(reg: any): void {
  if(reg.registro !== undefined){
    this.mfiltros.pk_cpersona = reg.registro.cpersona;
    this.rqMantenimiento.cpersona = reg.registro.cpersona;
    this.consultar();
  }
}*/

/**Se llama automaticamente luego de ejecutar una consulta. */
//public postQuery(resp: any) {
/*super.postQueryEntityBean(resp);
this.total();
if (this.totalN > 0) {
  this.espromeringreso = false;
}
try {
  setTimeout(() => {
    this.tbldenomina['el'].nativeElement.getElementsByTagName('input')[0].focus();
  }, 100);
} catch (err) {
}
this.filtrarVentanilla(this.mcampos.csucursal, this.mcampos.cagencia);*/
//}
// Fin CONSULTA *********************

// Inicia MANTENIMIENTO *********************
/*grabar(): void {

}

public crearDtoMantenimiento() {
  const mantenimiento = super.getMantenimiento(1);
  super.addMantenimientoPorAlias(this.alias, mantenimiento);
}

public postCommit(resp: any) {
  super.postCommitEntityBean(resp);
}

ejecutarConsutaProducto () {
  this.rqConsulta.CODIGOCONSULTA = 'CONSULTARPRODFINANCIEROS';
  this.rqConsulta.c 
}*/










