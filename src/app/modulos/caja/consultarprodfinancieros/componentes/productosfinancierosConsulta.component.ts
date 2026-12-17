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


  // Inicia CONSULTA 
  consultar() {
    if (!this.validaFiltrosConsulta()) {
      return;
    }

    // Envía el código de consulta y los filtros al método ejecutar(RqConsulta rq) en Java
    this.rqConsulta.CODIGOCONSULTA = 'CONSULTARPRODFINANCIEROS';
    this.rqConsulta.mdatos.tipoproducto = this.mfiltros.tipoproducto;  //rqConsulta, mdatos, mfiltros son generales en el proyecto
    this.rqConsulta.mdatos.estado = this.mfiltros.estado;              //mdatos es del backend y mfiltro del fontend

    super.consultar();
  }

  validaFiltrosConsulta(): boolean {
    if (this.estaVacio(this.mfiltros.tipoproducto) || this.estaVacio(this.mfiltros.estado)) {
      //if (this.estaVacio(this.mfiltros.tipoproducto)) {
      this.mostrarMensajeError('DEBE SELECCIONAR TIPO DE PRODUCTO Y ESTADO');
      return false;
    }
    return true;
  }

  /** Se llama automáticamente luego de ejecutar la consulta en el core */
  public postQuery(resp: any) {
    if (resp.cod === 'OK') {
      // Lee la lista que se puso en rq.getResponse().put("PRODUCTOSFINANCIEROS", listaProductos)
      this.lregistros = resp.PRODUCTOSFINANCIEROS || resp.mdatos?.PRODUCTOSFINANCIEROS || [];
    }
  }
  // Fin CONSULTA *********************

  ejecutarConsultaPorCodigo() {

  }
}


